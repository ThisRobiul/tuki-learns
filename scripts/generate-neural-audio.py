#!/usr/bin/env python3
"""Generate Tuki's licensed, pre-rendered Bengali and English neural audio.

Build-only dependencies: requirements-neural-audio.txt and ffmpeg on PATH.
Model weights stay outside the app/repository. No API credentials or paid service.

  python scripts/generate-neural-audio.py --prepare-models /tmp/tuki-models
  node --experimental-strip-types scripts/export-audio-catalogue.mjs /tmp/catalogue.json
  python scripts/generate-neural-audio.py --catalogue /tmp/catalogue.json \
    --models /tmp/tuki-models --output public/audio --workers 2 --threads 2

A catalogue is a list (or {"entries": [...]}) of {key, text, language} entries.
Keys must be the original normalized "bn:text" / "en:text" keys used by the app.
Files include the complete engine/settings fingerprint, so upgrades cannot reuse
old eSpeak/cache filenames. The manifest is replaced only after every clip passes.
"""
from __future__ import annotations

import argparse
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor, as_completed
from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys
import time
import unicodedata
import urllib.request

HERE = Path(__file__).resolve().parent
SOURCES = json.loads((HERE / 'neural-audio-sources.json').read_text())
_ENGINE = None
_BN = None
_EN = None
_OPTIONS = {}


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open('rb') as f:
        for block in iter(lambda: f.read(1024 * 1024), b''):
            h.update(block)
    return h.hexdigest()


def normalized(text: str) -> str:
    return ' '.join(unicodedata.normalize('NFC', text).split())


def write_json(path: Path, data) -> None:
    temporary = path.with_suffix(path.suffix + '.tmp')
    temporary.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n')
    temporary.replace(path)


def download(url: str, path: Path, expected: str) -> None:
    if path.exists() and sha256(path) == expected:
        return
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_suffix(path.suffix + '.download')
    with urllib.request.urlopen(url, timeout=120) as source, temporary.open('wb') as target:
        shutil.copyfileobj(source, target)
    if sha256(temporary) != expected:
        temporary.unlink(missing_ok=True)
        raise ValueError(f'Checksum mismatch: {url}')
    temporary.replace(path)
    print(f'Downloaded {path.name}', flush=True)


def prepare_models(folder: Path) -> None:
    bn = SOURCES['bengali']
    base = f"https://huggingface.co/{bn['model']}/resolve/{bn['revision']}/"
    manifest = folder / 'model' / 'MANIFEST.json'
    download(base + 'MANIFEST.json', manifest, bn['manifestSha256'])
    files = json.loads(manifest.read_text())['files']
    required = {
        name: digest for name, digest in files.items()
        if name.startswith(('indic_tiny_tts/', 'onnx/'))
        or name in ('config.json', 'LICENSE.md')
    }
    tasks = [(base + name, folder / 'model' / name, digest) for name, digest in required.items()]
    tasks += [(v['url'], folder / 'english' / k, v['sha256'])
              for k, v in SOURCES['english']['assets'].items()]
    with ThreadPoolExecutor(max_workers=4) as pool:
        for result in as_completed([pool.submit(download, *task) for task in tasks]):
            result.result()
    print(f'Pinned models ready: {folder}', flush=True)


def verify_models(folder: Path) -> dict:
    manifest = folder / 'model' / 'MANIFEST.json'
    if not manifest.exists() or sha256(manifest) != SOURCES['bengali']['manifestSha256']:
        raise ValueError('Bengali model MANIFEST checksum mismatch; use --prepare-models.')
    required = json.loads(manifest.read_text())['files']
    checked = 0
    for name, digest in required.items():
        if name.startswith(('indic_tiny_tts/', 'onnx/')) or name in ('config.json', 'LICENSE.md'):
            p = folder / 'model' / name
            if not p.is_file() or sha256(p) != digest:
                raise ValueError(f'Bengali model file missing or altered: {name}')
            checked += 1
    for name, asset in SOURCES['english']['assets'].items():
        p = folder / 'english' / name
        if not p.is_file() or sha256(p) != asset['sha256']:
            raise ValueError(f'English model file missing or altered: {name}')
        checked += 1
    return {'filesVerified': checked, 'checksums': 'SHA-256'}


def default_spoken_text(text: str, language: str) -> str:
    """A visible exercise blank must be audible; separated letters stay letters."""
    blank = 'ফাঁকা ঘর' if language == 'bn' else 'blank'
    for written, letters in [('b _ o k', ('B', None, 'O', 'K')),
                             ('f _ s h', ('F', None, 'S', 'H')),
                             ('s t _ r', ('S', 'T', None, 'R'))]:
        text = text.replace(written, ', '.join(blank if c is None else c for c in letters))
    return re.sub(r'_+', blank, text)


def load_catalogue(path: Path) -> list[dict]:
    data = json.loads(path.read_text())
    entries = data.get('entries') if isinstance(data, dict) else data
    if not isinstance(entries, list) or not entries:
        raise ValueError('Catalogue must contain a nonempty entries array.')
    output = {}
    for entry in entries:
        language = entry.get('language')
        text = entry.get('text')
        if language not in ('bn', 'en') or not isinstance(text, str) or not normalized(text):
            raise ValueError(f'Invalid catalogue entry: {entry!r}')
        text = normalized(text)
        key = f'{language}:{text}'
        if entry.get('key', key) != key:
            raise ValueError(f'Key does not match normalized text: {entry!r}')
        # spokenText is an optional reviewed pronunciation override. Original
        # lookup keys stay intact and the actual rendered text is recorded.
        spoken = normalized(entry.get('spokenText', default_spoken_text(text, language)))
        if not spoken:
            raise ValueError(f'Blank pronunciation override: {key}')
        row = {'key': key, 'text': text, 'language': language, 'spokenText': spoken}
        if key in output and output[key] != row:
            raise ValueError(f'Conflicting duplicate: {key}')
        output[key] = row
    return list(output.values())


def start_worker(options: dict) -> None:
    global _OPTIONS
    _OPTIONS = options


def engine(language: str):
    global _BN, _EN
    folder = Path(_OPTIONS['models'])
    if language == 'bn':
        if _BN is None:
            sys.path.insert(0, str(folder / 'model'))
            from indic_tiny_tts import TinyTTSOnnx
            _BN = TinyTTSOnnx.from_pretrained(str(folder / 'model'), threads=_OPTIONS['threads'])
        return _BN
    if _EN is None:
        import onnxruntime as ort
        from kokoro_onnx import Kokoro
        settings = ort.SessionOptions()
        settings.intra_op_num_threads = _OPTIONS['threads']
        settings.inter_op_num_threads = 1
        session = ort.InferenceSession(str(folder / 'english' / 'kokoro-v1.0.onnx'),
            sess_options=settings, providers=['CPUExecutionProvider'])
        _EN = Kokoro.from_session(session, str(folder / 'english' / 'voices-v1.0.bin'))
    return _EN


def metrics(wav, sample_rate: int, text: str) -> dict:
    import numpy as np
    wav = np.asarray(wav, dtype=np.float32).ravel()
    if not wav.size or not np.isfinite(wav).all():
        raise ValueError(f'Empty/non-finite waveform for {text!r}')
    duration = len(wav) / sample_rate
    peak = float(np.max(np.abs(wav)))
    rms = float(np.sqrt(np.mean(wav.astype(np.float64) ** 2)))
    clipped = float(np.mean(np.abs(wav) >= 0.999))
    letters = sum(unicodedata.category(char).startswith(('L', 'N')) for char in text)
    # Deliberately broad bounds catch blank/truncated/exploded output; they are
    # not an intelligibility or accent score. Short letters remain supported.
    if duration < max(0.12, letters / 65) or duration > max(20, letters * 2.0):
        raise ValueError(f'Implausible duration {duration:.3f}s for {text!r}')
    if rms < 0.0005 or peak < 0.005:
        raise ValueError(f'Silent/near-silent speech for {text!r}')
    if clipped > 0.001:
        raise ValueError(f'Clipped synthesis for {text!r}: {clipped:.2%}')
    return {'durationSeconds': round(duration, 4), 'peak': round(peak, 6),
            'rms': round(rms, 6), 'clippedFraction': clipped, 'samples': len(wav)}


def clip_name(row: dict, fingerprint: str) -> str:
    identity = f"{fingerprint}\n{row['key']}\n{row['spokenText']}"
    digest = hashlib.sha256(identity.encode()).hexdigest()[:20]
    return f"neural3-{row['language']}-{digest}.mp3"


def speech_segments(text: str, language: str) -> list[dict]:
    """Speak visible operators/signs and preserve both scripts in quiz prompts."""
    symbols = {'bn': {'+': 'যোগ', '−': 'বিয়োগ', '×': 'গুণ', '÷': 'ভাগ', '=': 'সমান'},
               'en': {'+': 'plus', '−': 'minus', '×': 'times', '÷': 'divided by', '=': 'equals'}}
    for sign, word in symbols[language].items():
        text = text.replace(sign, f' {word} ')
    # Hyphens inside words stay intact; a spaced numeric minus is an operator.
    text = re.sub(r'(?<=\d)\s+-\s+(?=\d)', ' বিয়োগ ' if language == 'bn' else ' minus ', text)
    vowel_signs = {'া': 'আ কার', 'ি': 'ই কার', 'ী': 'ঈ কার', 'ু': 'উ কার', 'ূ': 'ঊ কার',
                   'ৃ': 'ঋ কার', 'ে': 'এ কার', 'ৈ': 'ঐ কার', 'ো': 'ও কার', 'ৌ': 'ঔ কার', '্': 'হসন্ত'}
    for sign, name in vowel_signs.items():
        text = re.sub(r'(?<![\u0980-\u09ff])' + sign + r'(?![\u0980-\u09ff])', name, text)
    foreign = r'([\u0980-\u09ff]+(?:[ \t]+[\u0980-\u09ff]+)*)' if language == 'en' else r"([A-Za-z]+(?:[ ’'\-]+[A-Za-z]+)*)"
    parts = re.split(foreign, text)
    segments = []
    for index, part in enumerate(parts):
        part = normalized(part)
        if not part:
            continue
        segment_language = ('bn' if language == 'en' else 'en') if index % 2 else language
        if not any(unicodedata.category(c).startswith(('L', 'N', 'M')) for c in part):
            if segments:
                segments[-1]['text'] += part
            continue
        if segment_language == 'en' and re.fullmatch('[a-zA-Z]', part):
            part = part.upper() + '.'
        segments.append({'text': part, 'language': segment_language})
    if not segments:
        raise ValueError(f'No speakable text after normalization: {text!r}')
    return segments


def render_speech(text: str, language: str):
    import numpy as np
    segments = speech_segments(text, language)
    pieces = []
    for segment in segments:
        tts = engine(segment['language'])
        cfg = SOURCES['bengali' if segment['language'] == 'bn' else 'english']
        if segment['language'] == 'bn':
            wav = tts.synthesize(segment['text'], voice=cfg['voice'], speed=cfg['speed'], seed=cfg['seed'])
            rate = tts.sample_rate
            segment['normalizedText'] = tts.normalize(segment['text'])
        else:
            wav, rate = tts.create(segment['text'], voice=cfg['voice'], speed=cfg['speed'], lang=cfg['locale'])
        m = metrics(wav, rate, segment['text'])
        segment['durationSeconds'] = m['durationSeconds']
        # Balance both voices when a sentence switches script. Preserve pitch.
        gain = min(0.085 / m['rms'], 0.86 / m['peak'])
        wav = np.asarray(wav, dtype=np.float32) * gain
        if pieces:
            pieces.append(np.zeros(int(rate * 0.06), dtype=np.float32))
        pieces.append(wav)
    return np.concatenate(pieces), rate, segments


def process_entry(row: dict) -> dict:
    import numpy as np
    started = time.perf_counter()
    out = Path(_OPTIONS['output'])
    filename = clip_name(row, _OPTIONS['fingerprint'])
    target = out / filename
    report_path = out / '.neural-build' / (filename + '.json')
    if target.exists() and report_path.exists():
        previous = json.loads(report_path.read_text())
        if previous.get('sha256') == sha256(target) and previous.get('key') == row['key']:
            return {**previous, 'reused': True}
    language = row['language']
    cfg = SOURCES['bengali' if language == 'bn' else 'english']
    wav, rate, segments = render_speech(row['spokenText'], language)
    source_metrics = metrics(wav, rate, row['spokenText'])
    # Constant gain preserves voice pitch and dynamics. Keep generous peak
    # headroom for lossy encoding; no artificial pitch change is applied.
    gain = min(0.085 / source_metrics['rms'], 0.86 / source_metrics['peak'])
    wav = (np.asarray(wav, dtype=np.float32) * gain).astype('<f4')
    fade = min(int(rate * 0.003), len(wav) // 2)
    if fade:
        wav[:fade] *= np.linspace(0, 1, fade, dtype=np.float32)
        wav[-fade:] *= np.linspace(1, 0, fade, dtype=np.float32)
    wav = np.concatenate((np.zeros(int(rate * 0.04), dtype='<f4'), wav,
                          np.zeros(int(rate * 0.08), dtype='<f4')))
    temporary = target.with_suffix('.tmp.mp3')
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y',
        '-f', 'f32le', '-ar', str(rate), '-ac', '1', '-i', 'pipe:0',
        '-c:a', 'libmp3lame', '-b:a', '64k', '-ar', '24000', '-ac', '1',
        '-map_metadata', '-1', str(temporary)], input=wav.tobytes(), check=True,
        stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    # Decode every final MP3 before publishing the catalogue.
    decoded = subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error',
        '-i', str(temporary), '-f', 'f32le', '-ar', '24000', '-ac', '1', 'pipe:1'],
        check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE).stdout
    decoded_wav = np.frombuffer(decoded, dtype='<f4')
    final_metrics = metrics(decoded_wav, 24000, row['spokenText'])
    if abs(len(decoded_wav) / 24000 - len(wav) / rate) > 0.15:
        raise ValueError(f'MP3 lost samples: {row["key"]}')
    temporary.replace(target)
    result = {**row, 'file': filename, 'engine': cfg['model'], 'voice': cfg['voice'],
        'speed': cfg['speed'], 'sourceMetrics': source_metrics, 'metrics': final_metrics,
        'gain': round(gain, 5), 'bytes': target.stat().st_size,
        'sha256': sha256(target), 'generationSeconds': round(time.perf_counter() - started, 4),
        'fingerprint': _OPTIONS['fingerprint'], 'segments': segments}
    write_json(report_path, result)
    return result


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--catalogue', type=Path)
    parser.add_argument('--models', type=Path)
    parser.add_argument('--prepare-models', type=Path, help='Download public pinned, checksum-verified models here.')
    parser.add_argument('--output', type=Path, default=HERE.parent / 'public' / 'audio')
    parser.add_argument('--workers', type=int, default=2)
    parser.add_argument('--threads', type=int, default=2)
    args = parser.parse_args()
    if args.prepare_models:
        prepare_models(args.prepare_models.resolve())
        if not args.catalogue:
            return
        args.models = args.models or args.prepare_models
    if not args.catalogue or not args.models:
        parser.error('--catalogue and --models are required for generation.')
    if args.workers < 1 or args.threads < 1:
        parser.error('--workers and --threads must be positive.')
    if shutil.which('ffmpeg') is None:
        parser.error('ffmpeg is required on PATH.')
    model_check = verify_models(args.models.resolve())
    rows = load_catalogue(args.catalogue)
    args.output.mkdir(parents=True, exist_ok=True)
    (args.output / '.neural-build').mkdir(exist_ok=True)
    fingerprint = hashlib.sha256(json.dumps(SOURCES, sort_keys=True).encode()).hexdigest()
    options = {'models': str(args.models.resolve()), 'output': str(args.output.resolve()),
               'threads': args.threads, 'fingerprint': fingerprint}
    started = time.perf_counter()
    results = []
    # English is slower; starting it first avoids leaving a slow final tail.
    scheduled = sorted(rows, key=lambda r: (r['language'] != 'en', -len(r['spokenText'])))
    with ProcessPoolExecutor(max_workers=args.workers, initializer=start_worker, initargs=(options,)) as pool:
        pending = {pool.submit(process_entry, row): row['key'] for row in scheduled}
        for future in as_completed(pending):
            try:
                results.append(future.result())
            except Exception as exc:
                for task in pending:
                    task.cancel()
                raise RuntimeError(f'Failed {pending[future]!r}: {exc}') from exc
            if len(results) % 50 == 0 or len(results) == len(rows):
                print(f'Checked {len(results)}/{len(rows)} clips ({time.perf_counter() - started:.1f}s)', flush=True)
    by_key = {r['key']: r for r in results}
    if len(by_key) != len(rows):
        raise RuntimeError('Incomplete audio output; manifest remains unchanged.')
    manifest = {row['key']: by_key[row['key']]['file'] for row in rows}
    stamp = datetime.now(timezone.utc).isoformat()
    report = {'builtAt': stamp, 'pipeline': SOURCES['pipelineVersion'], 'fingerprint': fingerprint,
        'catalogueSha256': sha256(args.catalogue), 'modelVerification': model_check,
        'elapsedSeconds': round(time.perf_counter() - started, 3),
        'clips': len(rows), 'reused': sum(r.get('reused', False) for r in results),
        'bytes': sum(r['bytes'] for r in results),
        'durationSeconds': round(sum(r['metrics']['durationSeconds'] for r in results), 3),
        'quality': SOURCES['quality'], 'entries': [by_key[row['key']] for row in rows]}
    write_json(args.output / 'quality-report.json', report)
    write_json(args.output / 'build-info.json', {'tool': 'Pre-generated neural speech',
        'version': SOURCES['pipelineVersion'], 'builtAt': stamp, 'clips': len(rows),
        'output': SOURCES['output'], 'license': 'Tuki original text and generated narration: CC BY 4.0; upstream model and dataset credits below.',
        'quality': SOURCES['quality'], 'sources': SOURCES})
    write_json(args.output / 'manifest.json', manifest)
    print(json.dumps({k: report[k] for k in ('clips', 'reused', 'bytes', 'durationSeconds', 'elapsedSeconds')}, indent=2))


if __name__ == '__main__':
    main()

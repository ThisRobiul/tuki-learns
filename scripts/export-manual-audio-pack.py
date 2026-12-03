#!/usr/bin/env python3
"""Export a frozen Tuki catalogue as individual and optional batch TTS transcripts.

No network access, credentials, audio generation, or repository writes.
The output directory must be new so existing user recordings cannot be replaced.
"""
import argparse
import csv
import hashlib
import io
import json
import re
import unicodedata
from pathlib import Path


VERSION = "0.3.0"
BATCH_SIZE = 10
SEPARATOR = "\n<long pause>\n"
EXPECTED_COUNTS = {"bn": 905, "en": 874}


def normalize(text):
    return re.sub(r"\s+", " ", unicodedata.normalize("NFC", text)).strip()


def default_spoken_text(text, language):
    blank = "ফাঁকা ঘর" if language == "bn" else "blank"
    for written, letters in [
        ("b _ o k", ["B", blank, "O", "K"]),
        ("f _ s h", ["F", blank, "S", "H"]),
        ("s t _ r", ["S", "T", blank, "R"]),
    ]:
        text = text.replace(written, ", ".join(letters))
    return re.sub(r"_+", blank, text)


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def json_data(value):
    return (json.dumps(value, ensure_ascii=False, indent=2) + "\n").encode("utf-8")


def csv_data(rows, fieldnames):
    target = io.StringIO(newline="")
    writer = csv.DictWriter(target, fieldnames=fieldnames, lineterminator="\r\n")
    writer.writeheader()
    writer.writerows(rows)
    # Excel and similar programs reliably detect Bengali with the UTF-8 BOM.
    return target.getvalue().encode("utf-8-sig")


def validate_catalogue(value, overrides):
    rows = value if isinstance(value, list) else value.get("entries")
    if not isinstance(rows, list) or not rows:
        raise ValueError("A nonempty catalogue array is required")
    output = []
    keys = set()
    counts = {"bn": 0, "en": 0}
    for row in rows:
        language = row.get("language")
        text = row.get("text")
        if language not in counts or not isinstance(text, str) or not text:
            raise ValueError("Invalid language or transcript")
        if normalize(text) != text or row.get("key") != f"{language}:{text}":
            raise ValueError("Original key/text normalization mismatch")
        if row["key"] in keys:
            raise ValueError("Duplicate original key")
        keys.add(row["key"])
        actual = overrides.get(row["key"], row.get("spokenText", default_spoken_text(text, language)))
        if not isinstance(actual, str) or not normalize(actual):
            raise ValueError("Invalid spoken transcript")
        actual = normalize(actual)
        if "<" in actual or ">" in actual:
            raise ValueError("Individual transcripts must not include generation tags")
        counts[language] += 1
        output.append({"key": row["key"], "text": text, "spokenText": actual, "language": language})
    if counts != EXPECTED_COUNTS:
        raise ValueError(f"Unexpected catalogue coverage: {counts}")
    if set(overrides) - keys:
        raise ValueError("Reviewed override contains a key absent from the original catalogue")
    if not overrides and sum(row["spokenText"] != row["text"] for row in output) != 14:
        raise ValueError("Expected exactly 14 reviewed gap-exercise adjustments")
    return output


def build(catalogue_path, destination, overrides_path=None):
    source_bytes = catalogue_path.read_bytes()
    source = json.loads(source_bytes)
    override_bytes = overrides_path.read_bytes() if overrides_path else None
    overrides = json.loads(override_bytes) if override_bytes else {}
    if not isinstance(overrides, dict) or any(not isinstance(key, str) or not isinstance(value, str) or not value.strip() for key, value in overrides.items()):
        raise ValueError("Reviewed overrides must be an exact-key to nonempty spoken-text object")
    rows = validate_catalogue(source, overrides)
    if destination.exists():
        raise FileExistsError("Choose a new output directory; existing files are never replaced")
    destination.mkdir(parents=True)
    files = {}

    def save(relative, data):
        file = destination / relative
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_bytes(data)
        files[relative] = {"bytes": len(data), "sha256": sha256(data)}

    counters = {"bn": 0, "en": 0}
    languages = {"bn": [], "en": []}
    manifest = {}
    csv_rows = []
    adjustments = []
    batch_map = {}
    batch_csv = []
    for row in rows:
        lang = row["language"]
        counters[lang] += 1
        ident = f"{lang.upper()}-{counters[lang]:04d}"
        audio = f"{ident}.wav"
        batch_id = f"{lang.upper()}-BATCH-{(counters[lang] - 1) // BATCH_SIZE + 1:03d}"
        individual_file = f"individual/{lang}/{ident}.txt"
        transcript_bytes = (row["spokenText"] + "\n").encode("utf-8")
        record = {
            "id": ident,
            "language": lang,
            "key": row["key"],
            "text": row["text"],
            "spokenText": row["spokenText"],
            "individualTextFile": individual_file,
            "transcriptSha256": sha256(transcript_bytes),
            "batchId": batch_id,
            "batchPosition": (counters[lang] - 1) % BATCH_SIZE + 1,
        }
        manifest[audio] = record
        languages[lang].append(record)
        save(individual_file, transcript_bytes)
        csv_rows.append({
            "id": ident, "language": lang, "expected_audio_filename": audio,
            "individual_text_file": individual_file, "original_key": row["key"],
            "original_text": row["text"], "spoken_text": row["spokenText"],
            "transcript_adjusted": "yes" if row["spokenText"] != row["text"] else "no",
            "batch_id": batch_id, "batch_position": record["batchPosition"],
        })
        if row["spokenText"] != row["text"]:
            reason = "Reviewed spoken form for written notation; original application lookup key preserved" if row["key"] in overrides else "Make the written exercise blank audible; preserve the original application lookup key"
            adjustments.append({"id": ident, "language": lang, "original_text": row["text"], "spoken_text": row["spokenText"], "reason": reason})

    for language, items in languages.items():
        for start in range(0, len(items), BATCH_SIZE):
            group = items[start:start + BATCH_SIZE]
            batch_id = group[0]["batchId"]
            text_file = f"batches/{language}/{batch_id}.txt"
            audio_file = f"{batch_id}.wav"
            save(text_file, (SEPARATOR.join(row["spokenText"] for row in group) + "\n").encode("utf-8"))
            batch_map[audio_file] = {
                "batchId": batch_id,
                "language": language,
                "textFile": text_file,
                "phraseIds": [row["id"] for row in group],
                "phraseCount": len(group),
                "separatorTag": "<long pause>",
                "requiresSegmentationAndListeningReview": True,
            }
            for index, row in enumerate(group, 1):
                batch_csv.append({"batch_id": batch_id, "expected_batch_audio_filename": audio_file, "batch_text_file": text_file, "position": index, "phrase_id": row["id"], "expected_individual_audio_filename": row["id"] + ".wav", "original_key": row["key"]})

        if language == "bn":
            heading = "শুধু যাচাইয়ের তালিকা — এই পুরো ফাইল দিয়ে অডিও তৈরি করবেন না।\nএখানে লেখা ID এবং পর্যালোচনার শিরোনাম অডিওতে পড়া হবে না।\nঅডিও তৈরির জন্য individual অথবা batches ফোল্ডারের TXT ব্যবহার করুন।\n\n"
            filename = "review/Bangla-review-only.txt"
        else:
            heading = "REVIEW ONLY — DO NOT GENERATE AUDIO FROM THIS WHOLE FILE.\nIDs and review labels must not be spoken.\nUse the TXT files inside individual or batches for generation.\n\n"
            filename = "review/English-review-only.txt"
        chunks = []
        for row in items:
            block = f"{row['id']}\n{row['spokenText']}"
            if row["text"] != row["spokenText"]:
                block += f"\n[Original displayed exercise: {row['text']}]"
            chunks.append(block)
        save(filename, (heading + "\n\n".join(chunks) + "\n").encode("utf-8"))

    save("manifest.json", json_data(manifest))
    save("manifest.csv", csv_data(csv_rows, list(csv_rows[0])))
    save("batches/batch-map.json", json_data(batch_map))
    save("batches/batch-map.csv", csv_data(batch_csv, list(batch_csv[0])))
    save("pronunciation-adjustments.csv", csv_data(adjustments, list(adjustments[0])))
    save("catalogue.original.json", source_bytes)
    if override_bytes:
        save("reviewed-spoken-overrides.json", override_bytes)
    info = {
        "packVersion": VERSION,
        "catalogueSha256": sha256(source_bytes),
        "phraseCount": len(rows),
        "languageCounts": counters,
        "individualTextFiles": len(rows),
        "batchSize": BATCH_SIZE,
        "batchTextFiles": len(batch_map),
        "batchCounts": {lang: sum(row["language"] == lang for row in batch_map.values()) for lang in counters},
        "spokenTranscriptAdjustments": len(adjustments),
        "explicitReviewedOverrides": len(overrides),
        "reviewedOverridesSha256": sha256(override_bytes) if override_bytes else None,
        "idAssignment": "Catalogue order preserved within each language; IDs are frozen for this v0.3.0 pack",
        "individualTranscriptContent": "Spoken text only, followed by one newline; no IDs or generation instructions",
        "batchTranscriptContent": "Spoken texts only, separated by the Google TTS <long pause> tag; no spoken IDs or headings",
        "reviewListsAreNotGenerationInput": True,
        "expectedAudioFormat": "WAV preferred; original, unprocessed Google output",
        "batchSegmentationStatus": "Optional convenience only: each returned batch requires segmentation and listening review; pause tags do not provide exact provider timestamps",
        "generatedAudioIncluded": False,
        "credentialsIncluded": False,
    }
    save("pack-info.json", json_data(info))
    save("text-files-sha256.json", json_data(files))

    # Verify what reached disk: one exact entry/file per original key and one
    # appearance in the optional batches, with no missing or duplicated rows.
    if len(manifest) != len(rows) or {row["key"] for row in manifest.values()} != {row["key"] for row in rows}:
        raise AssertionError("Manifest coverage differs from original catalogue")
    ids = [row["id"] for row in manifest.values()]
    batch_ids = [ident for row in batch_map.values() for ident in row["phraseIds"]]
    if len(set(ids)) != len(rows) or sorted(ids) != sorted(batch_ids):
        raise AssertionError("Batch/individual ID coverage mismatch")
    for row in manifest.values():
        if (destination / row["individualTextFile"]).read_text(encoding="utf-8") != row["spokenText"] + "\n":
            raise AssertionError("Individual transcript changed while writing")
    print(json.dumps({**info, "output": str(destination), "corePackFiles": len(files)}, ensure_ascii=False))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--catalogue", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--overrides", type=Path, help="Root-approved exact original-key to spoken-text JSON map")
    args = parser.parse_args()
    build(args.catalogue, args.output, args.overrides)


if __name__ == "__main__":
    main()

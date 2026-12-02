import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from 'react';
import {
  Brush,
  Check,
  ChevronLeft,
  ChevronRight,
  Circle,
  Download,
  Eraser,
  Flower2,
  FolderHeart,
  PaintBucket,
  Palette,
  Pencil,
  Redo2,
  RotateCcw,
  Save,
  Trash2,
  Square,
  Triangle,
  Undo2,
  X,
} from 'lucide-react';
import type { ActivityProps } from '../../types';
import { commitRasterHistory, floodFill, hexToRgba, samePixels } from './pixels';
import { StrokeSession, ArtworkLoadIntent } from './interaction';
import {
  ARTWORK_WIDTH as WIDTH,
  ARTWORK_HEIGHT as HEIGHT,
  GALLERY_KEY,
  readGallery,
  saveArtwork,
  deleteArtwork,
  newArtworkId,
  galleryTransaction,
  browserGalleryStorage,
  type Artwork,
  type GalleryResult,
} from './gallery';
import StudioDialog from './StudioDialog';
import { tabDestination } from './writingState';
import { drawTemplate, templates, type TemplateId } from './templates';
import './studio.css';

type Mode = 'free' | 'color' | 'steps';
type Tool = 'brush' | 'pencil' | 'eraser' | 'fill' | 'circle' | 'square' | 'triangle';
type StrokeSettings = { tool: Tool; color: string; size: number };
type PendingAction =
  { kind: 'page'; mode: Mode; template: TemplateId } | { kind: 'leave'; proceed: () => void };
interface NavigationIntent {
  path: string;
  proceed: () => void;
}
const colourNames: Record<string, [string, string]> = {
  '#f27257': ['প্রবাল লাল', 'Coral'],
  '#f6ac55': ['কমলা', 'Orange'],
  '#f7d966': ['হলুদ', 'Yellow'],
  '#7ecb95': ['হালকা সবুজ', 'Light green'],
  '#3ba38f': ['নীলচে সবুজ', 'Teal'],
  '#67b8e9': ['আকাশি', 'Sky blue'],
  '#637bd2': ['নীল', 'Blue'],
  '#9d79ce': ['বেগুনি', 'Purple'],
  '#e694b7': ['গোলাপি', 'Pink'],
  '#835d4a': ['বাদামি', 'Brown'],
  '#34495e': ['গাঢ় নীল', 'Dark blue'],
  '#ffffff': ['সাদা', 'White'],
};
const palette = [
  '#f27257',
  '#f6ac55',
  '#f7d966',
  '#7ecb95',
  '#3ba38f',
  '#67b8e9',
  '#637bd2',
  '#9d79ce',
  '#e694b7',
  '#835d4a',
  '#34495e',
  '#ffffff',
];
export default function DrawingStudio({ language, onComplete }: ActivityProps) {
  const bn = language === 'bn';
  const t = (a: string, b: string) => (bn ? a : b);
  const [mode, setMode] = useState<Mode>('free');
  const [template, setTemplate] = useState<TemplateId>('flower');
  const [tool, setTool] = useState<Tool>('brush');
  const [color, setColor] = useState(palette[5]);
  const [size, setSize] = useState(12);
  const [step, setStep] = useState(0);
  const [status, setStatus] = useState('');
  const [cursor, setCursor] = useState(0);
  const [historyLength, setHistoryLength] = useState(1);
  const [initialGallery] = useState(() => readGallery(browserGalleryStorage));
  const [gallery, setGallery] = useState<Artwork[]>(initialGallery.ok ? initialGallery.items : []);
  const [galleryMessage, setGalleryMessage] = useState(
    initialGallery.ok
      ? ''
      : t(
          'সংরক্ষিত গ্যালারি পড়া যায়নি। নতুন ছবি ডাউনলোড করে রাখো।',
          'The saved gallery could not be read. Download new pictures to keep them.',
        ),
  );
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [pending, setPending] = useState<PendingAction | null>(null);
  const [deleting, setDeleting] = useState<Artwork | null>(null);
  const [deleteMessage, setDeleteMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveConflict, setSaveConflict] = useState(false);
  const [hasWork, setHasWork] = useState(false);
  const [dirty, setDirty] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const paint = useRef<HTMLCanvasElement | null>(null);
  const history = useRef<ImageData[]>([]);
  const cursorRef = useRef(0);
  const stroke = useRef(new StrokeSession<StrokeSettings>());
  const loadIntent = useRef(new ArtworkLoadIntent());
  const alive = useRef(true);
  const revision = useRef(0);
  const dirtyRef = useRef(false);
  const savedPixels = useRef<ImageData | null>(null);
  const savedBase = useRef<Artwork | null>(null);
  const recordedIds = useRef(new Set<string>());
  const start = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const last = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const before = useRef<ImageData | null>(null);
  const drawingId = useRef(newArtworkId());
  const templateInfo = templates.find((item) => item.id === template)!;
  const tabId = useId();

  const render = useCallback(
    (target?: HTMLCanvasElement, includeGuide = true) => {
      const board = target || canvas.current;
      const context = board?.getContext('2d');
      if (!context || !paint.current) return;
      context.clearRect(0, 0, WIDTH, HEIGHT);
      context.fillStyle = 'white';
      context.fillRect(0, 0, WIDTH, HEIGHT);
      context.drawImage(paint.current, 0, 0);
      if (mode === 'color') drawTemplate(context, template);
      if (mode === 'steps' && includeGuide)
        drawTemplate(context, template, step + 1, 'rgba(116,128,170,0.3)');
    },
    [mode, template, step],
  );

  useEffect(() => {
    alive.current = true;
    const currentLoadIntent = loadIntent.current;
    const layer = document.createElement('canvas');
    layer.width = WIDTH;
    layer.height = HEIGHT;
    paint.current = layer;
    const context = layer.getContext('2d', { willReadFrequently: true });
    if (!context) {
      setStatus(
        t(
          'এই ব্রাউজারে আঁকার বোর্ড চালু করা যায়নি।',
          'This browser could not start the drawing board.',
        ),
      );
      return;
    }
    history.current = [context.getImageData(0, 0, WIDTH, HEIGHT)];
    cursorRef.current = 0;
    render();
    return () => {
      alive.current = false;
      currentLoadIntent.cancel();
      paint.current = null;
      history.current = [];
    };
    // One backing canvas for the mounted studio; mode changes only redraw its presentation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    render();
  }, [render]);
  function markDirty(value: boolean) {
    dirtyRef.current = value;
    setDirty(value);
  }
  function cancelStroke(pointerId?: number) {
    const ended = stroke.current.end(pointerId);
    if (!ended) return;
    const context = paint.current?.getContext('2d');
    if (context && before.current) context.putImageData(before.current, 0, 0);
    before.current = null;
    const board = canvas.current;
    if (board?.hasPointerCapture(ended.pointerId)) board.releasePointerCapture(ended.pointerId);
    render();
  }
  function invalidateLoad() {
    loadIntent.current.cancel();
    setLoading(false);
  }
  function closeGallery() {
    invalidateLoad();
    setGalleryOpen(false);
  }

  useEffect(() => {
    const refresh = (event: StorageEvent) => {
      if (event.key !== GALLERY_KEY && event.key !== null) return;
      const result = readGallery(browserGalleryStorage);
      if (result.ok) setGallery(result.items);
      // Open paint, its baseline version, and its unsaved changes are deliberately retained.
    };
    const beforeUnload = (event: BeforeUnloadEvent) => {
      if (!dirtyRef.current && !stroke.current.get()) return;
      event.preventDefault();
      event.returnValue = '';
    };
    const navigation = (event: Event) => {
      const intent = (event as CustomEvent<NavigationIntent>).detail;
      if (!dirtyRef.current && !stroke.current.get()) return;
      if (!intent || typeof intent.proceed !== 'function') return;
      event.preventDefault();
      cancelStroke();
      invalidateLoad();
      setPending({ kind: 'leave', proceed: intent.proceed });
    };
    const interrupt = () => cancelStroke();
    const visibility = () => {
      if (document.visibilityState === 'hidden') cancelStroke();
    };
    window.addEventListener('storage', refresh);
    window.addEventListener('beforeunload', beforeUnload);
    window.addEventListener('tuki:navigate', navigation);
    window.addEventListener('blur', interrupt);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener('beforeunload', beforeUnload);
      window.removeEventListener('tuki:navigate', navigation);
      window.removeEventListener('blur', interrupt);
      document.removeEventListener('visibilitychange', visibility);
    };
    // The event handlers use mutable canvas/session refs and preserve the current render mode.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [render]);

  function checkpoint() {
    const context = paint.current?.getContext('2d');
    if (!context) return;
    const snapshot = context.getImageData(0, 0, WIDTH, HEIGHT);
    const next = commitRasterHistory(history.current, cursorRef.current, snapshot, 12);
    if (!next.changed) return;
    history.current = next.history;
    cursorRef.current = next.cursor;
    setCursor(next.cursor);
    setHistoryLength(next.history.length);
    setHasWork(next.hasWork);
    revision.current++;
    invalidateLoad();
    setSaveConflict(false);
    markDirty(savedPixels.current ? !samePixels(snapshot, savedPixels.current) : next.hasWork);
    setStatus('');
  }
  function resetPage(nextMode: Mode, nextTemplate: TemplateId) {
    cancelStroke();
    invalidateLoad();
    const context = paint.current?.getContext('2d');
    if (!context) return;
    context.clearRect(0, 0, WIDTH, HEIGHT);
    history.current = [context.getImageData(0, 0, WIDTH, HEIGHT)];
    cursorRef.current = 0;
    setCursor(0);
    setHistoryLength(1);
    setMode(nextMode);
    setTemplate(nextTemplate);
    setStep(0);
    setPending(null);
    setHasWork(false);
    markDirty(false);
    setSaveConflict(false);
    savedPixels.current = null;
    savedBase.current = null;
    revision.current++;
    setStatus('');
    drawingId.current = newArtworkId();
    render();
  }
  function requestPage(nextMode: Mode, nextTemplate: TemplateId) {
    cancelStroke();
    invalidateLoad();
    if (dirtyRef.current) setPending({ kind: 'page', mode: nextMode, template: nextTemplate });
    else resetPage(nextMode, nextTemplate);
  }
  function getPoint(event: PointerEvent<HTMLCanvasElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(WIDTH - 1, ((event.clientX - rect.left) / rect.width) * WIDTH)),
      y: Math.max(0, Math.min(HEIGHT - 1, ((event.clientY - rect.top) / rect.height) * HEIGHT)),
    };
  }
  function segment(
    from: { x: number; y: number },
    to: { x: number; y: number },
    settings: StrokeSettings,
  ) {
    const { tool, color, size } = settings;
    const ctx = paint.current?.getContext('2d');
    if (!ctx) return;
    ctx.save();
    ctx.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over';
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = tool === 'pencil' ? Math.max(2, size / 3) : tool === 'eraser' ? size * 2 : size;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    if (Math.hypot(to.x - from.x, to.y - from.y) < 1) {
      ctx.beginPath();
      ctx.arc(to.x, to.y, ctx.lineWidth / 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  function shape(to: { x: number; y: number }, settings: StrokeSettings) {
    const { tool, color, size } = settings;
    const ctx = paint.current?.getContext('2d');
    if (!ctx || !before.current) return;
    ctx.putImageData(before.current, 0, 0);
    ctx.save();
    ctx.lineWidth = Math.max(3, size / 2);
    ctx.strokeStyle = color;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    const a = start.current;
    const width = to.x - a.x;
    const height = to.y - a.y;
    if (tool === 'circle')
      ctx.ellipse(
        (a.x + to.x) / 2,
        (a.y + to.y) / 2,
        Math.max(1, Math.abs(width) / 2),
        Math.max(1, Math.abs(height) / 2),
        0,
        0,
        Math.PI * 2,
      );
    if (tool === 'square') ctx.rect(a.x, a.y, width, height);
    if (tool === 'triangle') {
      ctx.moveTo((a.x + to.x) / 2, a.y);
      ctx.lineTo(to.x, to.y);
      ctx.lineTo(a.x, to.y);
      ctx.closePath();
    }
    ctx.stroke();
    ctx.restore();
  }
  function down(event: PointerEvent<HTMLCanvasElement>) {
    if (!paint.current || !stroke.current.begin(event, { tool, color, size })) return;
    event.preventDefault();
    invalidateLoad();
    const p = getPoint(event);
    const ctx = paint.current.getContext('2d');
    if (!ctx) {
      stroke.current.end(event.pointerId);
      return;
    }
    if (tool === 'fill') {
      stroke.current.end(event.pointerId);
      const composite = document.createElement('canvas');
      composite.width = WIDTH;
      composite.height = HEIGHT;
      render(composite, false);
      const image = composite.getContext('2d')!.getImageData(0, 0, WIDTH, HEIGHT);
      if (floodFill(image.data, WIDTH, HEIGHT, p.x, p.y, hexToRgba(color))) {
        ctx.putImageData(image, 0, 0);
        checkpoint();
        render();
      }
      return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    start.current = p;
    last.current = p;
    before.current = ctx.getImageData(0, 0, WIDTH, HEIGHT);
    if (tool === 'brush' || tool === 'pencil' || tool === 'eraser')
      segment(p, p, stroke.current.get()!.settings);
    render();
  }
  function move(event: PointerEvent<HTMLCanvasElement>) {
    const session = stroke.current.get(event.pointerId);
    if (!session) return;
    const p = getPoint(event);
    const { tool } = session.settings;
    if (tool === 'brush' || tool === 'pencil' || tool === 'eraser')
      segment(last.current, p, session.settings);
    else shape(p, session.settings);
    last.current = p;
    render();
  }
  function up(event: PointerEvent<HTMLCanvasElement>) {
    if (!stroke.current.get(event.pointerId)) return;
    move(event);
    stroke.current.end(event.pointerId);
    before.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId);
    checkpoint();
    render();
  }
  function cancel(event: PointerEvent<HTMLCanvasElement>) {
    cancelStroke(event.pointerId);
  }
  function restore(delta: number) {
    cancelStroke();
    invalidateLoad();
    const next = cursorRef.current + delta;
    const ctx = paint.current?.getContext('2d');
    if (!ctx || next < 0 || next >= history.current.length) return;
    const snapshot = history.current[next];
    ctx.putImageData(snapshot, 0, 0);
    cursorRef.current = next;
    setCursor(next);
    let visible = false;
    for (let i = 3; i < snapshot.data.length; i += 4) {
      if (snapshot.data[i] > 0) {
        visible = true;
        break;
      }
    }
    setHasWork(visible);
    revision.current++;
    setSaveConflict(false);
    markDirty(savedPixels.current ? !samePixels(snapshot, savedPixels.current) : visible);
    setStatus('');
    render();
  }
  function output() {
    const result = document.createElement('canvas');
    result.width = WIDTH;
    result.height = HEIGHT;
    render(result, false);
    return result;
  }
  function record(id: string) {
    if (!alive.current || recordedIds.current.has(id)) return;
    recordedIds.current.add(id);
    onComplete({
      id,
      subject: 'drawing',
      title: t('আমার রঙিন ছবি', 'My colourful artwork'),
      correct: 0,
      total: 0,
    });
  }
  function failure(result: Exclude<GalleryResult, { ok: true }>) {
    if (result.items) setGallery(result.items);
    if (result.reason === 'full') {
      setStatus(
        t(
          'গ্যালারিতে ছয়টি ছবি আছে। নতুন ছবিটি ডাউনলোড করো অথবা আগে একটি সংরক্ষিত ছবি মুছো।',
          'The gallery has six pictures. Download this picture, or delete one saved picture before saving another.',
        ),
      );
      return;
    }
    if (result.reason === 'conflict') {
      setSaveConflict(true);
      setStatus(
        t(
          'এই ছবিটি অন্য ট্যাবে বদলেছে। তোমার আঁকা অক্ষত আছে—নতুন ছবি হিসেবে রাখো বা ডাউনলোড করো।',
          'This saved picture changed in another tab. Your drawing is safe: save it as a new picture or download it.',
        ),
      );
    } else
      setStatus(
        t(
          'গ্যালারিতে রাখা যায়নি। বর্তমান আঁকা অক্ষত আছে; ডাউনলোড করে রাখো।',
          'Could not save to the gallery. Your current drawing is still here; download a copy to keep it.',
        ),
      );
  }
  async function save(asCopy = false) {
    cancelStroke();
    if (!hasWork || saving || (!dirtyRef.current && savedBase.current && !asCopy)) return;
    const layer = paint.current;
    const ctx = layer?.getContext('2d');
    if (!ctx) return;
    const sourceId = drawingId.current;
    const id = asCopy ? newArtworkId() : sourceId;
    const atRevision = revision.current;
    const pixels = ctx.getImageData(0, 0, WIDTH, HEIGHT);
    setSaving(true);
    try {
      const entry: Artwork = {
        id,
        title:
          mode === 'free' ? t('আমার ছবি', 'My artwork') : bn ? templateInfo.bn : templateInfo.en,
        date: Date.now(),
        image: output().toDataURL('image/png'),
      };
      const baseline = asCopy ? null : savedBase.current;
      const result = await galleryTransaction(() =>
        saveArtwork(browserGalleryStorage, entry, baseline),
      );
      if (!alive.current) return;
      if (!result.ok) {
        failure(result);
        return;
      }
      setGallery(result.items);
      setSaveConflict(false);
      if (drawingId.current === sourceId && paint.current === layer) {
        drawingId.current = id;
        savedBase.current = entry;
        savedPixels.current = pixels;
        markDirty(revision.current !== atRevision);
        setStatus(
          revision.current === atRevision
            ? t('ছবিটি এই ডিভাইসের গ্যালারিতে রাখা হয়েছে।', 'Saved to this device’s gallery.')
            : t(
                'এই সংস্করণটি রাখা হয়েছে। এরপরের নতুন আঁকা এখনো রাখা হয়নি।',
                'This version was saved. Your newer drawing changes are still unsaved.',
              ),
        );
      }
      record(id);
    } catch {
      if (alive.current) failure({ ok: false, reason: 'unavailable' });
    } finally {
      if (alive.current) setSaving(false);
    }
  }
  function download() {
    cancelStroke();
    if (!hasWork) return;
    const id = drawingId.current;
    const shouldRecord = dirtyRef.current || !savedBase.current;
    output().toBlob((blob) => {
      if (!blob) {
        if (alive.current)
          setStatus(
            t('ছবিটি তৈরি করা যায়নি। আবার চেষ্টা করো।', 'Could not create the picture. Try again.'),
          );
        return;
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `tuki-art-${new Date().toISOString().slice(0, 10)}.png`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      if (alive.current) {
        setStatus(t('ছবি ডাউনলোডের জন্য প্রস্তুত।', 'Your picture is ready to download.'));
        if (shouldRecord) record(id);
      }
    }, 'image/png');
  }
  function loadArtwork(art: Artwork) {
    cancelStroke();
    if (dirtyRef.current) {
      setStatus(
        t(
          'গ্যালারির ছবি খোলার আগে বর্তমান ছবিটি সংরক্ষণ করো বা নতুন পাতা নাও।',
          'Save or clear the current picture before opening another.',
        ),
      );
      closeGallery();
      return;
    }
    const intent = loadIntent.current.begin();
    const layer = paint.current;
    const image = new Image();
    setLoading(true);
    setGalleryMessage('');
    image.onload = () => {
      if (!alive.current || layer !== paint.current || !loadIntent.current.finish(intent)) return;
      setLoading(false);
      if (image.naturalWidth !== WIDTH || image.naturalHeight !== HEIGHT) {
        setGalleryMessage(t('ছবিটির মাপ ঠিক নেই।', 'This picture has an unexpected size.'));
        return;
      }
      const ctx = layer?.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, WIDTH, HEIGHT);
      ctx.drawImage(image, 0, 0, WIDTH, HEIGHT);
      const snapshot = ctx.getImageData(0, 0, WIDTH, HEIGHT);
      history.current = [snapshot];
      savedPixels.current = snapshot;
      savedBase.current = art;
      cursorRef.current = 0;
      revision.current++;
      setCursor(0);
      setHistoryLength(1);
      setHasWork(true);
      markDirty(false);
      setMode('free');
      setGalleryOpen(false);
      drawingId.current = art.id;
      setSaveConflict(false);
      setStatus(t('ছবিটি আবার আঁকার জন্য খুলেছি।', 'Your picture is open for more drawing.'));
      render();
    };
    image.onerror = () => {
      if (loadIntent.current.finish(intent) && alive.current) {
        setLoading(false);
        setGalleryMessage(t('ছবিটি খোলা যায়নি।', 'Could not open that picture.'));
      }
    };
    image.src = art.image;
  }
  async function removeSavedPicture() {
    if (!deleting) return;
    const expected = deleting;
    const result = await galleryTransaction(() => deleteArtwork(browserGalleryStorage, expected));
    if (!alive.current) return;
    if (!result.ok) {
      if (result.items) setGallery(result.items);
      setDeleteMessage(
        result.reason === 'conflict'
          ? t(
              'ছবিটি অন্য ট্যাবে বদলেছে। গ্যালারি আবার দেখে নিশ্চিত করো।',
              'This picture changed in another tab. Review the gallery and confirm again.',
            )
          : t(
              'ছবিটি মুছতে পারিনি। আবার চেষ্টা করো।',
              'Could not delete this picture. Please try again.',
            ),
      );
      return;
    }
    setGallery(result.items);
    setDeleting(null);
    if (drawingId.current === expected.id) {
      savedBase.current = null;
      savedPixels.current = null;
      markDirty(hasWork);
    }
  }
  const tools: { id: Tool; bn: string; en: string; icon: typeof Pencil }[] = [
    { id: 'brush', bn: 'তুলি', en: 'Brush', icon: Brush },
    { id: 'pencil', bn: 'পেন্সিল', en: 'Pencil', icon: Pencil },
    { id: 'eraser', bn: 'রাবার', en: 'Eraser', icon: Eraser },
    { id: 'fill', bn: 'রং ভরি', en: 'Fill', icon: PaintBucket },
    { id: 'circle', bn: 'গোল', en: 'Circle', icon: Circle },
    { id: 'square', bn: 'চারকোনা', en: 'Rectangle', icon: Square },
    { id: 'triangle', bn: 'ত্রিভুজ', en: 'Triangle', icon: Triangle },
  ];

  return (
    <section className="studio-page">
      <div className="studio-heading">
        <div>
          <span className="studio-eyebrow">
            <Palette size={15} />
            {t('রঙে রঙে কল্পনার গল্প', 'A little colour. A lot of imagination.')}
          </span>
          <h1>{t('আমার আঁকার ঘর', 'My little art studio')}</h1>
          <p>{t('তোমার ভাবনাগুলো রঙিন হয়ে উঠুক।', 'Let your ideas come to life in colour.')}</p>
        </div>
        <button
          className="studio-secondary"
          onClick={() => {
            cancelStroke();
            invalidateLoad();
            const result = readGallery(browserGalleryStorage);
            if (result.ok) {
              setGallery(result.items);
              setGalleryMessage('');
            } else
              setGalleryMessage(
                t(
                  'সংরক্ষিত গ্যালারি পড়া যায়নি। নতুন ছবি ডাউনলোড করে রাখো।',
                  'The saved gallery could not be read. Download new pictures to keep them.',
                ),
              );
            setGalleryOpen(true);
          }}
        >
          <FolderHeart size={18} />
          {t('আমার ছবিগুলো', 'My pictures')}
          <span className="studio-count">{gallery.length}</span>
        </button>
      </div>
      <div className="studio-tabs" role="tablist" aria-label={t('আঁকার ধরন', 'Drawing mode')}>
        {(
          [
            { id: 'free', bn: 'ইচ্ছেমতো আঁকি', en: 'Free drawing' },
            { id: 'color', bn: 'রং করি', en: 'Colouring book' },
            { id: 'steps', bn: 'ধাপে ধাপে আঁকি', en: 'Draw step by step' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            role="tab"
            id={`${tabId}-tab-${item.id}`}
            aria-controls={`${tabId}-panel`}
            tabIndex={mode === item.id ? 0 : -1}
            onKeyDown={(event) => {
              const options: Mode[] = ['free', 'color', 'steps'];
              const index = tabDestination(event.key, options.indexOf(item.id), options.length);
              if (index === null) return;
              event.preventDefault();
              const buttons =
                event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('button');
              buttons?.item(index)?.focus();
              if (options[index] !== mode) requestPage(options[index], template);
            }}
            aria-selected={mode === item.id}
            className={mode === item.id ? 'is-active' : ''}
            onClick={() => {
              if (mode !== item.id) requestPage(item.id, template);
            }}
          >
            {bn ? item.bn : item.en}
          </button>
        ))}
      </div>
      <div
        className="drawing-layout"
        role="tabpanel"
        id={`${tabId}-panel`}
        aria-labelledby={`${tabId}-tab-${mode}`}
      >
        <aside className="drawing-tool-panel">
          <h2>{t('আমার রংতুলি', 'My art tools')}</h2>
          <div className="drawing-tool-grid">
            {tools.map((item) => (
              <button
                key={item.id}
                className={tool === item.id ? 'is-active' : ''}
                aria-pressed={tool === item.id}
                onClick={() => {
                  cancelStroke();
                  setTool(item.id);
                }}
              >
                <item.icon size={22} />
                <span>{bn ? item.bn : item.en}</span>
              </button>
            ))}
          </div>
          <div className="drawing-panel-rule" />
          <h3>{t('রং বেছে নিই', 'Pick a colour')}</h3>
          <div className="drawing-palette">
            {palette.map((item) => (
              <button
                key={item}
                aria-label={`${t('রং', 'Colour')}: ${colourNames[item][bn ? 0 : 1]}`}
                title={colourNames[item][bn ? 0 : 1]}
                aria-pressed={color === item}
                style={{ '--swatch': item } as CSSProperties}
                className={color === item ? 'is-selected' : ''}
                onClick={() => {
                  cancelStroke();
                  setColor(item);
                  if (tool === 'eraser') setTool('brush');
                }}
              >
                {color === item && (
                  <Check
                    size={18}
                    style={{ color: item === '#ffffff' || item === '#f7d966' ? '#34495e' : '#fff' }}
                  />
                )}
              </button>
            ))}
          </div>
          <label className="drawing-custom-color">
            <span>{t('নিজের রং', 'Custom colour')}</span>
            <input
              type="color"
              aria-label={t('অন্য রং বেছে নাও', 'Choose another colour')}
              value={color}
              onChange={(event) => {
                cancelStroke();
                setColor(event.target.value);
                if (tool === 'eraser') setTool('brush');
              }}
            />
          </label>
          <label className="drawing-size">
            <span>
              {t('তুলির মাপ', 'Brush size')}
              <b>{size}</b>
            </span>
            <input
              type="range"
              aria-label={t('তুলির মাপ', 'Brush size')}
              min="3"
              max="40"
              value={size}
              onChange={(event) => {
                cancelStroke();
                setSize(Number(event.target.value));
              }}
            />
          </label>
          <div className="drawing-panel-rule" />
          <p className="drawing-tool-tip">
            {tool === 'fill'
              ? t('ঘেরা জায়গার ভেতর ছুঁয়ে রং ভরো।', 'Tap inside an enclosed area to fill it.')
              : ['circle', 'square', 'triangle'].includes(tool)
                ? t(
                    'এক জায়গা থেকে অন্য জায়গায় টেনে আকৃতি আঁকো।',
                    'Drag from one point to another to draw a shape.',
                  )
                : t(
                    'আঙুল বা মাউস দিয়ে আঁকো। ভুল হলে আগের অবস্থায় ফিরতে পারো।',
                    'Draw with your finger or mouse. Undo is always here if you need it.',
                  )}
          </p>
        </aside>
        <div className="drawing-main">
          {mode !== 'free' && (
            <div className="drawing-template-row">
              {templates.map((item) => (
                <button
                  key={item.id}
                  className={template === item.id ? 'is-active' : ''}
                  onClick={() => {
                    if (template !== item.id) requestPage(mode, item.id);
                  }}
                >
                  <span>{item.icon}</span>
                  {bn ? item.bn : item.en}
                </button>
              ))}
            </div>
          )}
          <div className="drawing-board-shell">
            <div className="drawing-board-header">
              <span>
                <span className="drawing-paper-dot" />
                {mode === 'free'
                  ? t('একটি নতুন সাদা পাতা', 'A fresh page for your ideas')
                  : bn
                    ? templateInfo.bn
                    : templateInfo.en}
              </span>
              <div className="studio-tool-buttons">
                <button
                  disabled={cursor === 0}
                  onClick={() => restore(-1)}
                  aria-label={t('আগের অবস্থায়', 'Undo')}
                  title={t('আগের অবস্থায়', 'Undo')}
                >
                  <Undo2 size={19} />
                </button>
                <button
                  disabled={cursor >= historyLength - 1}
                  onClick={() => restore(1)}
                  aria-label={t('পুনরায়', 'Redo')}
                  title={t('পুনরায়', 'Redo')}
                >
                  <Redo2 size={19} />
                </button>
                <button
                  disabled={!hasWork}
                  onClick={() => requestPage(mode, template)}
                  aria-label={t('নতুন পাতা', 'New page')}
                  title={t('নতুন পাতা', 'New page')}
                >
                  <RotateCcw size={18} />
                </button>
              </div>
            </div>
            <canvas
              ref={canvas}
              className={`drawing-canvas drawing-tool-${tool}`}
              width={WIDTH}
              height={HEIGHT}
              aria-label={t(
                'আঁকার ক্যানভাস। আঙুল, মাউস বা স্টাইলাস ব্যবহার করো।',
                'Drawing canvas. Use your finger, mouse or stylus.',
              )}
              onPointerDown={down}
              onPointerMove={move}
              onPointerUp={up}
              onPointerCancel={cancel}
              onLostPointerCapture={cancel}
            />
            <div className="drawing-board-footer">
              <span>
                <Palette size={15} />
                {t('ছবিটি তোমার ডিভাইসেই থাকে', 'Your artwork stays on this device')}
              </span>
              <span>800 × 600</span>
            </div>
          </div>
          {mode === 'steps' && (
            <div className="drawing-step-card">
              <span className="drawing-step-number">{step + 1}</span>
              <div>
                <span>
                  {t('ধাপ', 'Step')} {step + 1} / 5
                </span>
                <p>{templateInfo.steps[step][bn ? 0 : 1]}</p>
              </div>
              <div className="studio-arrow-controls">
                <button
                  disabled={step === 0}
                  onClick={() => setStep(step - 1)}
                  aria-label={t('আগের ধাপ', 'Previous step')}
                >
                  <ChevronLeft size={19} />
                </button>
                <button
                  disabled={step === 4}
                  onClick={() => setStep(step + 1)}
                  aria-label={t('পরের ধাপ', 'Next step')}
                >
                  <ChevronRight size={19} />
                </button>
              </div>
            </div>
          )}
          <div className="drawing-bottom-row">
            <p role="status" aria-live="polite">
              {status ||
                t(
                  'প্রতিটি ছবিই সুন্দর, কারণ এটি তোমার আঁকা।',
                  'Every picture is special, because you made it.',
                )}
            </p>
            <div>
              <button
                className="studio-secondary"
                onClick={() => void save()}
                disabled={!hasWork || saving || (!dirty && Boolean(savedBase.current))}
              >
                <Save size={18} />
                {saving ? t('রাখা হচ্ছে…', 'Saving…') : t('গ্যালারিতে রাখি', 'Save picture')}
              </button>
              <button className="studio-primary" onClick={download} disabled={!hasWork}>
                <Download size={18} />
                {t('ডাউনলোড', 'Download')}
              </button>
            </div>
          </div>
        </div>
      </div>
      {pending && (
        <StudioDialog
          title={
            pending.kind === 'leave'
              ? t('চলতি আঁকা রেখে যাবে?', 'Leave your unsaved picture?')
              : t('নতুন পাতায় শুরু করবে?', 'Start a fresh page?')
          }
          onClose={() => setPending(null)}
          alert
        >
          <span className="studio-dialog-icon" aria-hidden="true">
            🎨
          </span>
          <p>
            {t(
              'বর্তমান আঁকা এখনো রাখা হয়নি। ফিরে গিয়ে গ্যালারিতে রাখো বা ডাউনলোড করো। ফেলে এগোলে এই আঁকা হারাবে।',
              'Your current picture has not been saved. Go back to save or download it. Discarding will lose this drawing.',
            )}
          </p>
          <div className="studio-dialog-actions">
            <button className="studio-secondary" autoFocus onClick={() => setPending(null)}>
              {t('ছবিতে ফিরি', 'Back to my picture')}
            </button>
            <button
              className="studio-primary"
              onClick={() => {
                if (pending.kind === 'leave') {
                  const proceed = pending.proceed;
                  markDirty(false);
                  setPending(null);
                  proceed();
                } else resetPage(pending.mode, pending.template);
              }}
            >
              {pending.kind === 'leave'
                ? t('ফেলে এগোই', 'Discard and leave')
                : t('নতুন পাতা নিই', 'Start fresh')}
            </button>
          </div>
        </StudioDialog>
      )}
      {galleryOpen && (
        <StudioDialog
          title={t('আমার ছবিগুলো', 'My pictures')}
          className="studio-gallery"
          onClose={closeGallery}
        >
          <div className="studio-gallery-heading">
            <span className="studio-eyebrow">
              {t('এই ডিভাইসের ছোট্ট প্রদর্শনী', 'This device’s little exhibition')}
            </span>
            <button
              className="studio-icon-button"
              onClick={closeGallery}
              aria-label={t('বন্ধ করি', 'Close gallery')}
            >
              <X size={22} />
            </button>
          </div>
          {galleryMessage && <p role="alert">{galleryMessage}</p>}
          {loading && <p role="status">{t('ছবিটি খুলছি…', 'Opening your picture…')}</p>}
          {gallery.length ? (
            <div className="studio-gallery-grid">
              {gallery.map((art) => (
                <div className="studio-gallery-item" key={art.id}>
                  <button
                    className="studio-art-open"
                    disabled={loading}
                    onClick={() => loadArtwork(art)}
                  >
                    <img src={art.image} alt={art.title} />
                    <strong>{art.title}</strong>
                    <span>{new Date(art.date).toLocaleDateString(bn ? 'bn-BD' : 'en-GB')}</span>
                  </button>
                  <button
                    className="studio-art-delete"
                    disabled={loading}
                    aria-label={`${t('ছবি মুছি', 'Delete picture')}: ${art.title}`}
                    onClick={() => {
                      setDeleteMessage('');
                      setDeleting(art);
                    }}
                  >
                    <Trash2 size={16} />
                    {t('মুছি', 'Delete')}
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="studio-gallery-empty">
              <Flower2 size={48} />
              <h3>{t('তোমার প্রথম ছবির অপেক্ষায়', 'Waiting for your first masterpiece')}</h3>
              <p>
                {t(
                  'একটি ছবি এঁকে গ্যালারিতে রাখো। এখানে ছয়টি ছবি রাখা যায়; পূর্ণ হলে আগে একটি মুছে জায়গা করো।',
                  'Draw something and save it. You can keep six pictures here. When it is full, delete one to make room.',
                )}
              </p>
            </div>
          )}
          <p className="studio-footnote">
            {t(
              'সব প্রোফাইল এই ডিভাইসের গ্যালারি ব্যবহার করে। ব্রাউজারের ডেটা মুছলে ছবিগুলোও মুছে যাবে। প্রিয় ছবিগুলো ডাউনলোড করে রাখো।',
              'Profiles share this device’s gallery. Clearing browser data removes these pictures. Download your favourites to keep them.',
            )}
          </p>
        </StudioDialog>
      )}
      {deleting && (
        <StudioDialog
          title={t('এই সংরক্ষিত ছবিটি মুছবে?', 'Delete this saved picture?')}
          onClose={() => setDeleting(null)}
          alert
        >
          <p>{deleting.title}</p>
          <p>
            {t(
              'শুধু এই ছবিটি গ্যালারি থেকে মুছবে। অন্য ছবিগুলো এবং চলতি ক্যানভাস থাকবে।',
              'Only this saved picture will be removed. Other pictures and your open canvas will be kept.',
            )}
          </p>
          {deleteMessage && <p role="alert">{deleteMessage}</p>}
          <div className="studio-dialog-actions">
            <button className="studio-secondary" autoFocus onClick={() => setDeleting(null)}>
              {t('রেখে দিই', 'Keep picture')}
            </button>
            <button className="studio-primary" onClick={() => void removeSavedPicture()}>
              {t('এই ছবিটি মুছি', 'Delete this picture')}
            </button>
          </div>
        </StudioDialog>
      )}
      {saveConflict && (
        <div className="studio-save-conflict" role="status">
          <button className="studio-secondary" disabled={saving} onClick={() => void save(true)}>
            {t('নতুন ছবি হিসেবে রাখি', 'Save as a new picture')}
          </button>
        </div>
      )}
    </section>
  );
}

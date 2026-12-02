import {
  useEffect,
  useId,
  useRef,
  useReducer,
  useState,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Eraser,
  Hand,
  Pencil,
  Play,
  Redo2,
  RotateCcw,
  Sparkles,
  Undo2,
  Volume2,
} from 'lucide-react';
import type { ActivityProps } from '../../types';
import {
  getGuide,
  pointsToPath,
  pointerPoint,
  validateStroke,
  type Point,
  type StrokeFailure,
} from './tracing';
import { writingPracticeId } from './activityIds';
import { StrokeSession } from './interaction';
import {
  writingReducer,
  emptyWriting,
  appendInkPoint,
  tabDestination,
  type InkStroke,
} from './writingState';
import './studio.css';

const groups = [
  {
    id: 'uppercase',
    bn: 'ABC বড় হাতের',
    en: 'ABC uppercase',
    letters: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
  },
  {
    id: 'bangla',
    bn: 'বাংলা বর্ণ',
    en: 'Bangla letters',
    letters: [
      'অ',
      'আ',
      'ই',
      'ঈ',
      'উ',
      'ঊ',
      'ঋ',
      'এ',
      'ঐ',
      'ও',
      'ঔ',
      'ক',
      'খ',
      'গ',
      'ঘ',
      'ঙ',
      'চ',
      'ছ',
      'জ',
      'ঝ',
      'ঞ',
      'ট',
      'ঠ',
      'ড',
      'ঢ',
      'ণ',
      'ত',
      'থ',
      'দ',
      'ধ',
      'ন',
      'প',
      'ফ',
      'ব',
      'ভ',
      'ম',
      'য',
      'র',
      'ল',
      'শ',
      'ষ',
      'স',
      'হ',
      'ড়',
      'ঢ়',
      'য়',
      'ৎ',
      'ং',
      'ঃ',
      'ঁ',
    ],
  },
  {
    id: 'lowercase',
    bn: 'abc ছোট হাতের',
    en: 'abc lowercase',
    letters: 'abcdefghijklmnopqrstuvwxyz'.split(''),
  },
  { id: 'digits', bn: '123 সংখ্যা', en: '123 numbers', letters: '0123456789'.split('') },
  { id: 'bn-digits', bn: '১২৩ সংখ্যা', en: 'Bangla numbers', letters: '০১২৩৪৫৬৭৮৯'.split('') },
  { id: 'free', bn: 'ইচ্ছেমতো লিখি', en: 'Free writing', letters: [''] },
];
const colors = ['#536bc5', '#e66a45', '#268d79', '#ac66ae', '#27394e'];
const colourNames: Record<string, [string, string]> = {
  '#536bc5': ['নীল', 'Blue'],
  '#e66a45': ['কমলা', 'Orange'],
  '#268d79': ['সবুজ', 'Green'],
  '#ac66ae': ['বেগুনি', 'Purple'],
  '#27394e': ['কালচে নীল', 'Ink blue'],
};
const messages: Record<StrokeFailure, [string, string]> = {
  short: ['আর একটু লম্বা করে টানি।', 'Make a longer line.'],
  start: ['সবুজ বিন্দু থেকে শুরু করি।', 'Start at the green dot.'],
  end: ['দাগের শেষ বিন্দু পর্যন্ত যাই।', 'Follow the line all the way to the end.'],
  direction: ['সবুজ থেকে কমলা বিন্দুর দিকে যাই।', 'Go from the green dot toward the orange dot.'],
  shape: ['ধীরে ধীরে দাগের ওপর দিয়ে যাই।', 'Follow the guide slowly.'],
  coverage: ['পুরো দাগটি অনুসরণ করি।', 'Try to cover the whole guide.'],
};

export default function WritingStudio({ language, level, onComplete, speak }: ActivityProps) {
  const bn = language === 'bn';
  const t = (a: string, b: string) => (bn ? a : b);
  const [groupId, setGroupId] = useState('uppercase');
  const [letterIndex, setLetterIndex] = useState(0);
  const [{ ink, redo, saved }, dispatch] = useReducer(writingReducer, undefined, emptyWriting);
  const [current, setCurrent] = useState<Point[]>([]);
  const [color, setColor] = useState(colors[0]);
  const [width, setWidth] = useState(9);
  const [eraser, setEraser] = useState(false);
  const [message, setMessage] = useState('');
  const [demo, setDemo] = useState(false);
  const inkId = useId().replace(/:/g, '');
  const board = useRef<SVGSVGElement>(null);
  const session = useRef(new StrokeSession<Pick<InkStroke, 'color' | 'width' | 'eraser'>>());
  const active = useRef<Point[]>([]);
  const group = groups.find((item) => item.id === groupId)!;
  const letter = group.letters[letterIndex] ?? group.letters[0];
  const guide = groupId === 'uppercase' || groupId === 'digits' ? getGuide(letter) : undefined;
  const step = ink.filter((stroke) => stroke.guided).length;
  const complete = Boolean(guide && step >= guide.strokes.length);
  const target = guide?.strokes[step];

  function cancelStroke(pointerId?: number) {
    const ended = session.current.end(pointerId);
    if (!ended) return;
    active.current = [];
    setCurrent([]);
    if (board.current?.hasPointerCapture(ended.pointerId))
      board.current.releasePointerCapture(ended.pointerId);
  }
  useEffect(() => {
    cancelStroke();
    dispatch({ type: 'clear' });
    setMessage('');
    setDemo(false);
    // A new character deliberately starts a fresh, unrecorded practice attempt.
  }, [groupId, letterIndex]);
  useEffect(() => {
    const interrupt = () => cancelStroke();
    const visibility = () => {
      if (document.visibilityState === 'hidden') cancelStroke();
    };
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const reducedMotion = () => {
      if (media.matches) setDemo(false);
    };
    window.addEventListener('blur', interrupt);
    document.addEventListener('visibilitychange', visibility);
    media.addEventListener('change', reducedMotion);
    return () => {
      window.removeEventListener('blur', interrupt);
      document.removeEventListener('visibilitychange', visibility);
      media.removeEventListener('change', reducedMotion);
    };
  }, []);

  function nextLetter(delta: number) {
    cancelStroke();
    setLetterIndex(
      (currentIndex) => (currentIndex + delta + group.letters.length) % group.letters.length,
    );
  }
  function point(event: PointerEvent<SVGSVGElement>) {
    return pointerPoint(event.clientX, event.clientY, event.currentTarget.getBoundingClientRect());
  }
  function start(event: PointerEvent<SVGSVGElement>) {
    if (
      (guide && complete) ||
      !session.current.begin(event, { color, width, eraser: !guide && eraser })
    )
      return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    active.current = [point(event)];
    setCurrent(active.current);
    setMessage('');
    setDemo(false);
  }
  function move(event: PointerEvent<SVGSVGElement>) {
    if (!session.current.get(event.pointerId)) return;
    const next = appendInkPoint(active.current, point(event));
    if (next === active.current) return;
    active.current = next;
    setCurrent(next);
  }
  function stop(event: PointerEvent<SVGSVGElement>) {
    const ended = session.current.end(event.pointerId);
    if (!ended) return;
    const points = appendInkPoint(active.current, point(event));
    active.current = [];
    setCurrent([]);
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId);
    const { color, width, eraser } = ended.settings;
    if (target) {
      const result = validateStroke(points, target, level === 1 ? 25 : level === 2 ? 21 : 18);
      if (!result.passed) {
        const text = messages[result.reason ?? 'shape'][bn ? 0 : 1];
        setMessage(text);
        speak(text, language);
        return;
      }
      const stroke: InkStroke = { points, color, width, eraser: false, guided: true };
      dispatch({ type: 'append', stroke });
      if (step + 1 === guide!.strokes.length) {
        const text = t('দারুণ! পুরো অক্ষরটি লিখেছ।', 'Lovely! You finished the whole character.');
        setMessage(text);
        speak(text, language);
        if (!saved)
          onComplete({
            id: `writing-${letter}`,
            subject: 'writing',
            title: `${letter} ${t('লেখা', 'tracing')}`,
            correct: guide!.strokes.length,
            total: guide!.strokes.length,
          });
        dispatch({ type: 'recorded' });
      } else {
        const text = t('হয়ে গেছে! এবার পরের দাগ।', 'Well done! Now the next stroke.');
        setMessage(text);
        speak(text, language);
      }
    } else {
      dispatch({ type: 'append', stroke: { points, color, width, eraser, guided: false } });
    }
  }
  function cancel(event: PointerEvent<SVGSVGElement>) {
    cancelStroke(event.pointerId);
  }
  function clear() {
    cancelStroke();
    dispatch({ type: 'clear' });
    setMessage('');
    setDemo(false);
  }
  function undo() {
    cancelStroke();
    dispatch({ type: 'undo' });
    setMessage('');
  }
  function redoStroke() {
    cancelStroke();
    dispatch({ type: 'redo' });
    setMessage('');
  }
  function finishPractice() {
    cancelStroke();
    if (!ink.some((stroke) => !stroke.eraser) || saved) return;
    dispatch({ type: 'recorded' });
    setMessage(t('তোমার অনুশীলন যোগ হয়েছে। সুন্দর চেষ্টা!', 'Practice recorded. A lovely effort!'));
    onComplete({
      id: writingPracticeId(groupId, letter),
      subject: 'writing',
      title: `${letter || t('নিজে', 'Free')} ${t('লেখার অনুশীলন', 'writing practice')}`,
      correct: 0,
      total: 0,
    });
  }

  // Erase only the ink layer. The guide and writing grid remain visible beneath it.
  const visibleStrokes = current.length
    ? [
        ...ink,
        {
          points: current,
          ...(session.current.get()?.settings ?? { color, width, eraser: !guide && eraser }),
          guided: false,
        },
      ]
    : ink;
  const inkLayer = visibleStrokes.reduce<ReactNode[]>((previous, stroke, index) => {
    const d = pointsToPath(stroke.points);
    if (stroke.eraser) {
      const maskId = `${inkId}-erase-${index}`;
      return [
        <g key={index}>
          <defs>
            <mask
              id={maskId}
              maskUnits="userSpaceOnUse"
              maskContentUnits="userSpaceOnUse"
              x="0"
              y="0"
              width="320"
              height="320"
            >
              <rect width="320" height="320" fill="white" />
              <path
                d={d}
                stroke="black"
                strokeWidth={stroke.width * 3}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </mask>
          </defs>
          <g mask={`url(#${maskId})`}>{previous}</g>
        </g>,
      ];
    }
    return [
      ...previous,
      <path
        key={index}
        d={d}
        fill="none"
        stroke={stroke.color}
        strokeWidth={stroke.width}
        strokeLinecap="round"
        strokeLinejoin="round"
      />,
    ];
  }, []);

  return (
    <section className="studio-page">
      <div className="studio-heading">
        <div>
          <span className="studio-eyebrow">
            <Pencil size={15} /> {t('ছোট্ট হাতে, নতুন লেখা', 'Little hands, big discoveries')}
          </span>
          <h1>{t('লিখতে শিখি', 'Let’s learn to write')}</h1>
          <p>{t('একটি করে দাগ। একটু করে শেখা।', 'One little stroke. One happy discovery.')}</p>
        </div>
        <span className="studio-chip">
          <Hand size={17} /> {t('আঙুল, মাউস বা স্টাইলাস', 'Finger, mouse or stylus')}
        </span>
      </div>
      <div className="studio-tabs" role="tablist" aria-label={t('লেখার ধরন', 'Writing category')}>
        {groups.map((item) => (
          <button
            key={item.id}
            role="tab"
            id={`${inkId}-tab-${item.id}`}
            aria-controls={`${inkId}-panel`}
            tabIndex={item.id === groupId ? 0 : -1}
            onKeyDown={(event) => {
              const index = tabDestination(
                event.key,
                groups.findIndex((group) => group.id === item.id),
                groups.length,
              );
              if (index === null) return;
              event.preventDefault();
              cancelStroke();
              setGroupId(groups[index].id);
              setLetterIndex(0);
              const buttons =
                event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('button');
              buttons?.item(index)?.focus();
            }}
            aria-selected={item.id === groupId}
            className={item.id === groupId ? 'is-active' : ''}
            onClick={() => {
              cancelStroke();
              setGroupId(item.id);
              setLetterIndex(0);
            }}
          >
            {bn ? item.bn : item.en}
          </button>
        ))}
      </div>
      <div
        className="writing-layout"
        role="tabpanel"
        id={`${inkId}-panel`}
        aria-labelledby={`${inkId}-tab-${groupId}`}
      >
        <aside className="writing-letter-panel">
          <h2>{t('কোনটি লিখবে?', 'Pick a character')}</h2>
          {groupId === 'free' ? (
            <div className="writing-free-note">
              <Sparkles />
              <p>
                {t(
                  'তোমার নাম, মনের কথা বা নতুন শব্দ—সব লিখতে পারো।',
                  'Your name, a happy thought or a new word. Write anything you like.',
                )}
              </p>
            </div>
          ) : (
            <div
              className={`writing-letter-grid ${groupId === 'bangla' ? 'writing-bangla-grid' : ''}`}
            >
              {group.letters.map((item, index) => (
                <button
                  key={item}
                  className={index === letterIndex ? 'is-active' : ''}
                  aria-pressed={index === letterIndex}
                  onClick={() => {
                    cancelStroke();
                    setLetterIndex(index);
                  }}
                >
                  {item}
                </button>
              ))}
            </div>
          )}
          <div className="writing-hint">
            <span>{guide ? '✦' : '✎'}</span>
            <p>
              {guide
                ? t(
                    'সবুজ বিন্দু থেকে শুরু করো। কমলা বিন্দুতে থামো।',
                    'Start at the green dot. Finish at the orange dot.',
                  )
                : t(
                    'নমুনা দেখে নিজে লেখো। এই মোডে লেখার শুদ্ধতা স্বয়ংক্রিয়ভাবে মাপা হয় না।',
                    'Use the sample to practise. This mode does not automatically score handwriting accuracy.',
                  )}
            </p>
          </div>
        </aside>
        <div className="writing-workspace">
          <div className="writing-board-top">
            <div>
              <span className="studio-eyebrow">
                {guide
                  ? t('দাগ অনুসরণ করি', 'Follow the guide')
                  : t('নিজে অনুশীলন করি', 'Practise freely')}
              </span>
              <h2>
                {groupId === 'free' ? (
                  t('তোমার লেখার খাতা', 'Your writing page')
                ) : (
                  <>
                    {letter}{' '}
                    <span>{guide ? t('লিখি', 'tracing') : t('লিখে দেখি', 'practice')}</span>
                  </>
                )}
              </h2>
            </div>
            {groupId !== 'free' && (
              <div className="studio-arrow-controls">
                <button
                  aria-label={t('আগের বর্ণ', 'Previous character')}
                  onClick={() => nextLetter(-1)}
                >
                  <ChevronLeft size={20} />
                </button>
                <button aria-label={t('পরের বর্ণ', 'Next character')} onClick={() => nextLetter(1)}>
                  <ChevronRight size={20} />
                </button>
              </div>
            )}
          </div>
          {guide && (
            <div className="writing-step-row" aria-label={t('লেখার ধাপ', 'Writing steps')}>
              {guide.strokes.map((_, index) => (
                <span
                  key={index}
                  className={index < step ? 'is-done' : index === step ? 'is-current' : ''}
                >
                  {index < step ? <Check size={14} /> : index + 1}
                </span>
              ))}
              <p>
                {complete
                  ? t('সব দাগ শেষ!', 'All strokes done!')
                  : `${t('দাগ', 'Stroke')} ${step + 1} / ${guide.strokes.length}`}
              </p>
            </div>
          )}
          <div className="writing-board-frame">
            <svg
              ref={board}
              className="writing-board"
              viewBox="0 0 320 320"
              aria-label={t('লেখার বোর্ড', 'Writing board')}
              role="img"
              onPointerDown={start}
              onPointerMove={move}
              onPointerUp={stop}
              onPointerCancel={cancel}
              onLostPointerCapture={cancel}
            >
              <defs>
                <pattern id="writing-grid" width="32" height="32" patternUnits="userSpaceOnUse">
                  <path d="M32 0H0V32" fill="none" stroke="#ecedf5" strokeWidth="0.7" />
                </pattern>
              </defs>
              <rect width="320" height="320" fill="white" />
              <rect width="320" height="320" fill="url(#writing-grid)" />
              <path d="M22 66H298 M22 254H298" stroke="#dce1ed" strokeWidth="1" />
              <path d="M22 160H298" stroke="#e5dcee" strokeDasharray="4 5" strokeWidth="1" />
              {!guide && letter && (
                <text
                  x="160"
                  y="251"
                  textAnchor="middle"
                  fontFamily={
                    groupId.includes('bangla') || groupId === 'bn-digits'
                      ? 'Noto Sans Bengali, sans-serif'
                      : 'sans-serif'
                  }
                  fontSize={groupId === 'bangla' ? 220 : 230}
                  fontWeight="500"
                  fill="#e9eaf3"
                >
                  {letter}
                </text>
              )}
              {guide?.strokes.map((stroke, index) => (
                <path
                  key={index}
                  d={pointsToPath(stroke)}
                  fill="none"
                  stroke={index === step ? '#b9dcd2' : '#e4e8ee'}
                  strokeWidth="15"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ))}
              {guide?.strokes.map((stroke, index) => (
                <path
                  key={`dots-${index}`}
                  d={pointsToPath(stroke)}
                  fill="none"
                  stroke={index === step ? '#69b19c' : '#c6ccd9'}
                  strokeWidth="2"
                  strokeDasharray="1 7"
                  strokeLinecap="round"
                />
              ))}
              {inkLayer}
              {target && !current.length && (
                <>
                  <circle
                    cx={target[0].x}
                    cy={target[0].y}
                    r="9"
                    fill="#269a78"
                    stroke="white"
                    strokeWidth="3"
                  />
                  <circle
                    cx={target[target.length - 1].x}
                    cy={target[target.length - 1].y}
                    r="5"
                    fill="#ee9c63"
                    stroke="white"
                    strokeWidth="2"
                  />
                </>
              )}
              {demo && target && (
                <circle r="8" fill="#ef7751" stroke="white" strokeWidth="3">
                  <animateMotion dur="2.7s" repeatCount="3" path={pointsToPath(target)} />
                </circle>
              )}
            </svg>
            {complete && (
              <div className="writing-celebration">
                <span>✦</span>
                <strong>{t('চমৎকার লিখেছ!', 'Beautifully done!')}</strong>
                <button onClick={() => nextLetter(1)}>
                  {t('পরেরটি লিখি', 'Try the next one')}
                </button>
              </div>
            )}
          </div>
          <div className="writing-feedback" role="status" aria-live="polite">
            {message ||
              (guide
                ? t('সবুজ বিন্দুতে ছুঁয়ে লেখা শুরু করো।', 'Touch the green dot to begin.')
                : t(
                    'নমুনার ওপর আঙুল বা মাউস দিয়ে লেখো।',
                    'Trace the sample with your finger or mouse.',
                  ))}
          </div>
          <div className="studio-toolbar">
            <div className="studio-color-picker">
              {colors.map((item) => (
                <button
                  key={item}
                  aria-label={`${t('কলমের রং', 'Pen colour')}: ${colourNames[item][bn ? 0 : 1]}`}
                  title={colourNames[item][bn ? 0 : 1]}
                  aria-pressed={color === item && !eraser}
                  className={color === item && !eraser ? 'is-selected' : ''}
                  style={{ '--swatch': item } as CSSProperties}
                  onClick={() => {
                    cancelStroke();
                    setColor(item);
                    setEraser(false);
                  }}
                />
              ))}
            </div>
            <label className="studio-width-control">
              <Pencil size={17} />
              <input
                aria-label={t('কলমের মাপ', 'Pen width')}
                type="range"
                min="4"
                max="17"
                value={width}
                onChange={(event) => {
                  cancelStroke();
                  setWidth(Number(event.target.value));
                }}
              />
            </label>
            <div className="studio-tool-buttons">
              {!guide && (
                <button
                  className={eraser ? 'is-active' : ''}
                  onClick={() => {
                    cancelStroke();
                    setEraser(!eraser);
                  }}
                  aria-pressed={eraser}
                  aria-label={t('রাবার', 'Eraser')}
                  title={t('রাবার', 'Eraser')}
                >
                  <Eraser size={19} />
                </button>
              )}
              <button
                disabled={!ink.length}
                onClick={undo}
                aria-label={t('আগের অবস্থায়', 'Undo')}
                title={t('আগের অবস্থায়', 'Undo')}
              >
                <Undo2 size={19} />
              </button>
              <button
                disabled={!redo.length}
                onClick={redoStroke}
                aria-label={t('পুনরায়', 'Redo')}
                title={t('পুনরায়', 'Redo')}
              >
                <Redo2 size={19} />
              </button>
              <button
                disabled={!ink.length}
                onClick={clear}
                aria-label={t('বোর্ড মুছি', 'Clear board')}
                title={t('বোর্ড মুছি', 'Clear board')}
              >
                <RotateCcw size={18} />
              </button>
            </div>
          </div>
          <div className="writing-actions">
            {guide ? (
              <button
                className="studio-secondary"
                disabled={complete}
                onClick={() => {
                  setDemo(false);
                  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                    setMessage(
                      t(
                        'সবুজ বিন্দু থেকে কমলা বিন্দু পর্যন্ত দাগটি অনুসরণ করো।',
                        'Follow the guide from the green dot to the orange dot.',
                      ),
                    );
                  } else requestAnimationFrame(() => setDemo(true));
                }}
              >
                <Play size={17} />
                {t('কীভাবে লিখব দেখি', 'Show me the stroke')}
              </button>
            ) : (
              <button
                className="studio-primary"
                onClick={finishPractice}
                disabled={!ink.length || saved}
              >
                <Check size={18} />
                {saved
                  ? t('অনুশীলন যোগ হয়েছে', 'Practice recorded')
                  : t('অনুশীলন শেষ করেছি', 'I finished practising')}
              </button>
            )}
            <button
              className="studio-quiet"
              onClick={() =>
                speak(
                  guide
                    ? t(
                        'সবুজ বিন্দু থেকে শুরু করো। দাগ ধরে কমলা বিন্দু পর্যন্ত লেখো।',
                        'Start at the green dot. Follow the line to the orange dot.',
                      )
                    : t(
                        'হালকা অক্ষরটির ওপর আঙুল বা কলম দিয়ে লিখে দেখো।',
                        'Write over the pale character with your finger or a pen.',
                      ),
                  language,
                )
              }
            >
              <Volume2 size={17} />
              {t('নির্দেশনা শুনি', 'Listen to instructions')}
            </button>
          </div>
        </div>
      </div>
      <p className="studio-footnote">
        {t(
          'ইংরেজি বড় হাতের বর্ণ ও ০–৯ ইংরেজি সংখ্যায় দাগের ক্রম, দিক এবং রেখা মিলিয়ে দেখা হয়। বাংলা ও ছোট হাতের ইংরেজি বর্ণে নমুনা দেখে অনুশীলন। এটি পেশাদার হাতের লেখা মূল্যায়ন নয়।',
          'Uppercase English and English digits have stroke order, direction and shape checks. Bangla and lowercase English use sample-based practice. This is a practice aid, not a professional handwriting assessment.',
        )}
      </p>
    </section>
  );
}

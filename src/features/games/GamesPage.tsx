import { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import type { CSSProperties, DragEvent, PointerEvent } from 'react';
import {
  Check,
  ChevronLeft,
  Headphones,
  Lightbulb,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import type { ActivityProps, Language, Level } from '../../types';
import {
  answerAttempt,
  buildQuestions,
  completionId,
  freshAttempt,
  games,
  makePairs,
  numberLabel,
  progressResult,
  revealHint,
  seededRandom,
  shuffle,
} from './engine';
import type { GameId, GameQuestion, Picture } from './engine';
import GameArt from './GameArt';
import { subscribeAudio } from '../../core/audio';
import { playbackMatchesQuestion } from './audio-attempt';
import {
  attemptMatch,
  continueMemoryRound,
  gameRoundKey,
  gameSessionReducer,
  newMatchRound,
  newMemoryRound,
  revealMemoryCard,
  selectMatchPicture,
} from './rounds';
import './games.css';

interface Result {
  correct: number;
  total: number;
}
interface CommonGameProps {
  level: Level;
  language: Language;
  practiceLanguage: Language;
  seed: number;
  onFinish: (result: Result) => void;
  speak: ActivityProps['speak'];
}
const t = (language: Language, bn: string, en: string) => (language === 'bn' ? bn : en);

function RoundProgress({
  current,
  total,
  language,
  label,
}: {
  current: number;
  total: number;
  language: Language;
  label?: string;
}) {
  return (
    <div className="game-round-progress">
      <span>{label || t(language, 'ছোট্ট অভিযান', 'Little adventure')}</span>
      <div
        className="game-progress-track"
        role="progressbar"
        aria-label={t(language, 'খেলার অগ্রগতি', 'Game progress')}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={current}
      >
        <span style={{ width: `${Math.min(100, (current / total) * 100)}%` }} />
      </div>
      <strong>
        {numberLabel(current, language)} / {numberLabel(total, language)}
      </strong>
    </div>
  );
}

function ChoiceGame({
  questions,
  language,
  practiceLanguage,
  onFinish,
  speak,
}: CommonGameProps & { questions: GameQuestion[] }) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [correct, setCorrect] = useState(false);
  const [hint, setHint] = useState(false);
  const [listened, setListened] = useState(false);
  const [audioProblem, setAudioProblem] = useState(false);
  const requestedAudio = useRef(false);
  const audioTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const attempt = useRef(freshAttempt());
  const score = useRef(0);
  const questionTitle = useRef<HTMLHeadingElement>(null);
  const q = questions[index];
  useEffect(() => {
    requestedAudio.current = false;
    const unsubscribe = subscribeAudio((status) => {
      if (!q?.audio || !requestedAudio.current) return;
      if (playbackMatchesQuestion(status, q.audio, requestedAudio.current)) {
        attempt.current = { ...attempt.current, listened: true };
        setListened(true);
        setAudioProblem(false);
        if (audioTimer.current) clearTimeout(audioTimer.current);
      } else if (status.kind === 'unavailable') setAudioProblem(true);
    });
    return () => {
      unsubscribe();
      if (audioTimer.current) clearTimeout(audioTimer.current);
    };
  }, [q?.id, q?.audio]);
  if (!q) return null;
  function choose(answer: string) {
    if (
      attempt.current.solved ||
      (q.audio && !attempt.current.listened && !attempt.current.assisted)
    )
      return;
    setSelected(answer);
    const nextAttempt = answerAttempt(attempt.current, answer === q.answer, Boolean(q.audio));
    attempt.current = nextAttempt;
    if (answer === q.answer) {
      if (nextAttempt.awarded) score.current++;
      setCorrect(true);
      speak(t(language, 'দারুণ! তুমি পেরেছ।', 'Lovely! You found it.'), language);
    }
  }
  function next() {
    if (!attempt.current.solved) return;
    requestedAudio.current = false;
    if (index === questions.length - 1) {
      onFinish({ correct: score.current, total: questions.length });
      return;
    }
    setIndex(index + 1);
    setSelected(null);
    setCorrect(false);
    setHint(false);
    setListened(false);
    setAudioProblem(false);
    attempt.current = freshAttempt();
    window.setTimeout(() => questionTitle.current?.focus(), 0);
  }
  return (
    <div className="game-play-surface">
      <RoundProgress
        current={index + (correct ? 1 : 0)}
        total={questions.length}
        language={language}
      />
      <div className="game-question-wrap">
        <h2 tabIndex={-1} ref={questionTitle}>
          {q.prompt[language]}
        </h2>
        {q.audio ? (
          <div className="game-listening-clue">
            <button
              className="game-listen-button"
              onClick={() => {
                requestedAudio.current = true;
                setAudioProblem(false);
                if (audioTimer.current) clearTimeout(audioTimer.current);
                audioTimer.current = setTimeout(() => {
                  if (requestedAudio.current && !attempt.current.listened) setAudioProblem(true);
                }, 2800);
                speak(q.audio!, q.audioLanguage || practiceLanguage);
              }}
            >
              <Volume2 size={29} />
              <span>
                {listened
                  ? t(language, 'আবার শুনি', 'Listen again')
                  : t(language, 'শব্দটি শোনো', 'Listen to the word')}
              </span>
            </button>
            <button
              className="game-hint-button"
              onClick={() => {
                attempt.current = revealHint(attempt.current);
                setHint(true);
              }}
            >
              <Lightbulb size={16} />
              {t(language, 'শোনা না গেলে শব্দটি দেখো', 'If audio is unavailable, see the word')}
            </button>
            {audioProblem && !hint && (
              <p className="game-audio-problem" role="status">
                {t(
                  language,
                  'অডিও শুরু হয়নি। কথা চালু করে আবার চেষ্টা করো, অথবা নিচের বোতামে শব্দটি দেখে খেলো।',
                  'Audio has not started. Turn voice on and try again, or use the word clue to keep playing.',
                )}
              </p>
            )}
            {hint && (
              <div className="game-audio-hint" role="status">
                {q.hint}
              </div>
            )}
          </div>
        ) : (
          <>
            {q.art && <GameArt kind={q.art} className="game-clue-art" />}
            {q.display && (
              <div
                className={`game-clue-display${q.display.length > 14 ? ' is-wide' : ''}`}
                lang={practiceLanguage}
              >
                {q.display}
              </div>
            )}
            <button
              className="game-read-prompt"
              onClick={() => speak(q.prompt[language], language)}
              aria-label={t(language, 'নির্দেশনা শুনি', 'Hear the instruction')}
            >
              <Volume2 size={18} />
            </button>
          </>
        )}
        <div className={`game-choices game-choices-${q.choices.length}`}>
          {q.choices.map((choice, i) => (
            <button
              key={choice.id}
              className={`game-choice${choice.art ? ' with-art' : ''}${selected === choice.id ? (correct ? ' is-correct' : ' is-retry') : ''}`}
              disabled={correct || Boolean(q.audio && !listened && !hint)}
              onClick={() => choose(choice.id)}
              aria-label={
                q.audio
                  ? t(
                      language,
                      `ছবি ${numberLabel(i + 1, language)}: ${choice.label}`,
                      `Picture ${i + 1}: ${choice.label}`,
                    )
                  : choice.label
              }
            >
              {choice.art ? (
                <GameArt kind={choice.art} color={choice.color} />
              ) : (
                <span className="game-choice-symbol" lang={practiceLanguage}>
                  {choice.big || choice.label}
                </span>
              )}
              {choice.art && !q.audio && <span className="game-choice-label">{choice.label}</span>}
              {selected === choice.id && (
                <span className="game-choice-mark">
                  {correct ? <Check size={19} /> : <RotateCcw size={17} />}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
      <div
        className={`game-feedback${correct ? ' is-positive' : selected ? ' is-gentle' : ''}`}
        aria-live="polite"
      >
        {correct ? (
          <>
            <div>
              <span className="game-feedback-icon">
                <Sparkles size={22} />
              </span>
              <p>
                <strong>{t(language, 'চমৎকার, ঠিক হয়েছে!', 'Wonderful, that’s it!')}</strong>
                {q.explanation && <span>{q.explanation[language]}</span>}
              </p>
            </div>
            <button className="game-primary" onClick={next}>
              {index === questions.length - 1
                ? t(language, 'শেষ করি', 'Finish')
                : t(language, 'পরেরটি', 'Next one')}
            </button>
          </>
        ) : selected ? (
          <>
            <div>
              <span className="game-feedback-icon">
                <Lightbulb size={22} />
              </span>
              <p>
                <strong>{t(language, 'আবার চেষ্টা করলে পারবে।', 'Let’s have another try.')}</strong>
                <span>
                  {t(
                    language,
                    'ভেবে দেখো, আরেকটি উত্তর বেছে নাও।',
                    'Take a look and choose another answer.',
                  )}
                </span>
              </p>
            </div>
          </>
        ) : (
          <p className="game-quiet-note">
            {t(
              language,
              'সময় নিয়ে ভাবো। এখানে তাড়াহুড়ো নেই।',
              'Take your time. There’s no rush here.',
            )}
          </p>
        )}
      </div>
    </div>
  );
}

interface MemoryCard {
  key: string;
  picture: Picture;
}
function MemoryGame({ level, language, practiceLanguage, seed, onFinish, speak }: CommonGameProps) {
  const cards = useMemo<MemoryCard[]>(() => {
    const random = seededRandom(seed);
    return shuffle(
      makePairs(level, random).flatMap((picture) => [
        { key: `${picture.id}-a`, picture },
        { key: `${picture.id}-b`, picture },
      ]),
      random,
    );
  }, [level, seed]);
  const tokens = useMemo(
    () => cards.map((card) => ({ key: card.key, pair: card.picture.id })),
    [cards],
  );
  const [round, setRound] = useState(newMemoryRound);
  const current = useRef(round);
  const cardGrid = useRef<HTMLDivElement>(null);
  const continueButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (round.waiting) continueButton.current?.focus({ preventScroll: true });
  }, [round.waiting]);
  function reveal(card: MemoryCard) {
    const next = revealMemoryCard(current.current, card.key, tokens);
    if (next === current.current) return;
    current.current = next;
    setRound(next);
    speak(card.picture.name[practiceLanguage], practiceLanguage);
    if (next.matched.length === cards.length / 2) onFinish({ correct: 0, total: cards.length / 2 });
  }
  const message =
    round.feedback === 'different'
      ? t(
          language,
          'দুটি ছবি আলাদা। যতক্ষণ ইচ্ছে দেখে মনে রাখো।',
          'These pictures are different. Take as long as you need to remember them.',
        )
      : round.feedback === 'pair'
        ? t(language, 'জোড়া পাওয়া গেছে! আরও খুঁজে দেখি।', 'A pair! Let’s discover another.')
        : t(language, 'দুটি কার্ড উল্টে মিল খুঁজি।', 'Turn two cards and look for a pair.');
  return (
    <div className="game-play-surface">
      <RoundProgress
        current={round.matched.length}
        total={cards.length / 2}
        language={language}
        label={t(language, 'মিলে যাওয়া জোড়া', 'Pairs discovered')}
      />
      <div className="game-question-wrap">
        <h2>
          {t(language, 'একই ছবির দুটি কার্ড খুঁজে নাও।', 'Find the two cards with the same picture.')}
        </h2>
        <p className="game-subinstruction">
          {t(
            language,
            'এখানে নম্বরের চাপ নেই। ভুল জোড়া দেখেও শেখা হয়।',
            'Every discovery helps. There is no accuracy score in this memory game.',
          )}
        </p>
        <div ref={cardGrid} className={`game-memory-grid game-memory-${cards.length}`}>
          {cards.map((card, i) => {
            const isMatched = round.matched.includes(card.picture.id);
            const visible = isMatched || round.open.includes(card.key);
            return (
              <button
                key={card.key}
                className={`game-memory-card${visible ? ' is-open' : ''}${isMatched ? ' is-matched' : ''}`}
                onClick={() => reveal(card)}
                disabled={isMatched || round.waiting || round.open.includes(card.key)}
                aria-label={
                  visible
                    ? `${card.picture.name[practiceLanguage]}${isMatched ? t(language, ', জোড়া মিলেছে', ', matched') : ''}`
                    : t(
                        language,
                        `কার্ড ${numberLabel(i + 1, language)}, উল্টে দেখি`,
                        `Card ${i + 1}, turn it over`,
                      )
                }
              >
                {visible ? (
                  <>
                    <GameArt kind={card.picture.id} />
                    <span>{card.picture.name[practiceLanguage]}</span>
                    {isMatched && <Check className="game-memory-check" size={17} />}
                  </>
                ) : (
                  <>
                    <span className="game-card-back-flower">
                      <GameArt kind="flower" />
                    </span>
                    <span className="game-card-back-dot" />
                  </>
                )}
              </button>
            );
          })}
        </div>
      </div>
      <div className="game-memory-message">
        <p aria-live="polite">{message}</p>
        {round.waiting && (
          <button
            ref={continueButton}
            className="game-secondary"
            onClick={() => {
              const next = continueMemoryRound(current.current);
              current.current = next;
              setRound(next);
              requestAnimationFrame(() =>
                cardGrid.current
                  ?.querySelector<HTMLButtonElement>('button:not(:disabled)')
                  ?.focus({ preventScroll: true }),
              );
            }}
          >
            {t(language, 'মনে রেখেছি, আবার খুঁজি', 'I’m ready — turn them over')}
          </button>
        )}
      </div>
    </div>
  );
}

function MatchingGame({
  level,
  language,
  practiceLanguage,
  seed,
  onFinish,
  speak,
}: CommonGameProps) {
  const pairs = useMemo(() => makePairs(level, seededRandom(seed)), [level, seed]);
  const ids = useMemo(() => pairs.map((picture) => picture.id), [pairs]);
  const words = useMemo(() => shuffle(pairs, seededRandom(seed + 47)), [pairs, seed]);
  const [round, setRound] = useState(newMatchRound);
  const current = useRef(round);
  const [dragging, setDragging] = useState<string | null>(null);
  const nativeSource = useRef<string | null>(null);
  const activePointer = useRef<{ id: string; pointerId: number; x: number; y: number } | null>(
    null,
  );
  const suppressClick = useRef(false);
  function select(source: string) {
    const next = selectMatchPicture(current.current, source, ids);
    current.current = next;
    setRound(next);
  }
  function match(source: string | null, target: string) {
    const previous = current.current;
    const next = attemptMatch(previous, source, target, ids);
    if (next === previous) return;
    current.current = next;
    setRound(next);
    if (next.matched.length > previous.matched.length) {
      const picture = pairs.find((p) => p.id === target)!;
      speak(picture.name[practiceLanguage], practiceLanguage);
      if (next.matched.length === pairs.length)
        onFinish({ correct: next.correct, total: pairs.length });
    }
  }
  function startPointer(e: PointerEvent<HTMLButtonElement>, id: string) {
    if (e.button !== 0 || !e.isPrimary || round.matched.includes(id)) return;
    suppressClick.current = false;
    activePointer.current = { id, pointerId: e.pointerId, x: e.clientX, y: e.clientY };
    select(id);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* Tap and keyboard matching remain available. */
    }
  }
  function endPointer(e: PointerEvent<HTMLButtonElement>) {
    const source = activePointer.current;
    if (!source || source.pointerId !== e.pointerId) return;
    activePointer.current = null;
    setDragging(null);
    const target = document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest<HTMLElement>('[data-match-target]')?.dataset.matchTarget;
    if (target) {
      suppressClick.current = true;
      match(source.id, target);
    }
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* Capture can already be released. */
    }
  }
  function drop(e: DragEvent<HTMLButtonElement>, target: string) {
    e.preventDefault();
    setDragging(null);
    // Text dragged from another page is not a move in this round.
    const source = nativeSource.current;
    if (source && e.dataTransfer.getData('text/plain') === source) match(source, target);
    nativeSource.current = null;
  }
  const message =
    round.feedback === 'choose-picture'
      ? t(language, 'আগে বাঁ পাশ থেকে একটি ছবি বেছে নাও।', 'First choose a picture on the left.')
      : round.feedback === 'retry'
        ? t(language, 'আরেকটি নাম বেছে নিয়ে দেখি।', 'Let’s try a different name.')
        : round.feedback === 'pair'
          ? t(
              language,
              'চমৎকার! ছবির সঙ্গে নাম মিলে গেছে।',
              'Lovely! You connected the picture and its name.',
            )
          : t(
              language,
              'প্রথমে একটি ছবি, তারপর তার নামটি বেছে নাও।',
              'Choose a picture, then choose its name.',
            );
  return (
    <div className="game-play-surface">
      <RoundProgress
        current={round.matched.length}
        total={pairs.length}
        language={language}
        label={t(language, 'ছবি ও শব্দের মিল', 'Picture partners')}
      />
      <div className="game-question-wrap">
        <h2>{t(language, 'ছবির সঙ্গে তার নাম মিলিয়ে দাও।', 'Match each picture with its name.')}</h2>
        <p className="game-subinstruction">
          {t(
            language,
            'ছবি টেনে নামের উপর রাখো, অথবা দুটিতে চাপ দাও।',
            'Drag a picture onto its name, or tap the two in turn.',
          )}
        </p>
        <div className="game-matching-board">
          <div className="game-matching-column">
            {pairs.map((picture) => (
              <button
                key={picture.id}
                className={`game-match-picture${round.selected === picture.id ? ' is-selected' : ''}${round.matched.includes(picture.id) ? ' is-matched' : ''}${dragging === picture.id ? ' is-dragging' : ''}`}
                disabled={round.matched.includes(picture.id)}
                aria-label={t(
                  language,
                  `ছবি: ${picture.name[practiceLanguage]}`,
                  `Picture: ${picture.name[practiceLanguage]}`,
                )}
                aria-pressed={round.selected === picture.id}
                draggable
                onDragStart={(e) => {
                  nativeSource.current = picture.id;
                  e.dataTransfer.setData('text/plain', picture.id);
                  select(picture.id);
                  setDragging(picture.id);
                }}
                onDragEnd={() => {
                  nativeSource.current = null;
                  setDragging(null);
                  suppressClick.current = false;
                }}
                onPointerDown={(e) => startPointer(e, picture.id)}
                onPointerMove={(e) => {
                  const p = activePointer.current;
                  if (
                    p?.pointerId === e.pointerId &&
                    Math.hypot(e.clientX - p.x, e.clientY - p.y) > 8
                  )
                    setDragging(p.id);
                }}
                onPointerUp={endPointer}
                onPointerCancel={(e) => {
                  if (activePointer.current?.pointerId === e.pointerId)
                    activePointer.current = null;
                  setDragging(null);
                }}
                onClick={() => {
                  if (suppressClick.current) {
                    suppressClick.current = false;
                    return;
                  }
                  select(picture.id);
                }}
              >
                <GameArt kind={picture.id} />
                {round.matched.includes(picture.id) && <Check size={18} />}
              </button>
            ))}
          </div>
          <div className="game-matching-path" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div className="game-matching-column">
            {words.map((picture) => (
              <button
                key={picture.id}
                data-match-target={picture.id}
                className={`game-match-word${round.matched.includes(picture.id) ? ' is-matched' : ''}${round.wrongTarget === picture.id ? ' is-retry' : ''}`}
                disabled={round.matched.includes(picture.id)}
                onDragOver={(e) => {
                  if (nativeSource.current) e.preventDefault();
                }}
                onDrop={(e) => drop(e, picture.id)}
                onClick={() => match(current.current.selected, picture.id)}
                lang={practiceLanguage}
              >
                {picture.name[practiceLanguage]}
                {round.matched.includes(picture.id) && <Check size={18} />}
              </button>
            ))}
          </div>
        </div>
      </div>
      <p className="game-memory-message" aria-live="polite">
        {message}
      </p>
    </div>
  );
}

export default function GamesPage({
  language,
  level,
  onComplete,
  speak,
  initialGame,
  initialPracticeLanguage,
}: ActivityProps & { initialGame?: string; initialPracticeLanguage?: string }) {
  const knownInitial = games.find((game) => game.id === initialGame)?.id ?? null;
  const routeLanguage =
    initialPracticeLanguage === 'bn' || initialPracticeLanguage === 'en'
      ? initialPracticeLanguage
      : undefined;
  const [session, dispatch] = useReducer(gameSessionReducer, {
    selected: knownInitial,
    practiceLanguage: routeLanguage ?? language,
    run: 0,
  });
  const { selected, practiceLanguage, run } = session;
  const [storedResult, setStoredResult] = useState<{ round: string; value: Result } | null>(null);
  const [initialSeed] = useState(() => Math.floor(Math.random() * 1_000_000));
  const completed = useRef<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const roundKey = gameRoundKey(session, level);
  const result = storedResult?.round === roundKey ? storedResult.value : null;
  const hasResult = result !== null;
  const config = games.find((game) => game.id === selected);
  const seed = initialSeed + run * 97;
  const hasLanguageChoice =
    selected !== null && ['matching', 'letters', 'listening', 'words'].includes(selected);
  const contentLanguage = hasLanguageChoice ? practiceLanguage : language;
  const questions = useMemo(
    () => (selected ? buildQuestions(selected, level, contentLanguage, seed) : []),
    [selected, level, contentLanguage, seed],
  );
  useEffect(() => {
    dispatch({ type: 'route', game: knownInitial, practiceLanguage: routeLanguage });
  }, [knownInitial, routeLanguage]);
  useEffect(() => {
    const target = hasResult ? resultHeading.current : heading.current;
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }, [roundKey, hasResult]);
  function begin(id: GameId) {
    dispatch({ type: 'begin', game: id });
  }
  function finish(nextResult: Result) {
    if (completed.current === roundKey || !selected || !config) return;
    completed.current = roundKey;
    setStoredResult({ round: roundKey, value: nextResult });
    onComplete({
      id: completionId(selected, level, contentLanguage),
      subject: 'games',
      title: config.title[language],
      ...progressResult(selected, nextResult),
    });
  }
  function restart() {
    dispatch({ type: 'replay' });
  }
  function changePracticeLanguage(next: Language) {
    dispatch({ type: 'language', language: next });
  }
  const engineProps = {
    language,
    level,
    practiceLanguage: contentLanguage,
    seed,
    onFinish: finish,
    speak,
  };
  if (!selected || !config)
    return (
      <section className="game-page">
        <div className="game-lobby-heading">
          <div>
            <p className="game-eyebrow">PLAY · DISCOVER · GROW</p>
            <h1 ref={heading} tabIndex={-1}>
              {t(language, 'খেলার ছলে শেখা', 'A little play. A lot to discover.')}
            </h1>
            <p>
              {t(
                language,
                'কৌতূহল নিয়ে এসো। আজ কোন খেলাটি খেলবে?',
                'Bring your curiosity. What shall we play today?',
              )}
            </p>
          </div>
          <div className="game-lobby-art" aria-hidden="true">
            <GameArt kind="star" />
            <GameArt kind="apple" />
            <GameArt kind="flower" />
          </div>
        </div>
        <div className="game-lobby-meta">
          <span>
            <Sparkles size={17} />
            {t(language, '৮টি মজার শেখার খেলা', '8 playful learning activities')}
          </span>
          <span>
            {t(language, 'কোনো টাইমার নেই, নিজের গতিতে খেলি', 'No timers. Play at your own pace.')}
          </span>
        </div>
        <div className="game-lobby-grid">
          {games.map((game) => (
            <button
              className="game-lobby-card"
              key={game.id}
              onClick={() => begin(game.id)}
              style={{ '--game-color': game.color } as CSSProperties}
            >
              <div className="game-lobby-card-art">
                <GameArt kind={game.art} />
                <span className="game-card-play">
                  <Play size={17} fill="currentColor" />
                </span>
              </div>
              <div className="game-lobby-card-copy">
                <span className="game-category">{game.tag[language]}</span>
                <h2>{game.title[language]}</h2>
                <p>{game.description[language]}</p>
              </div>
            </button>
          ))}
        </div>
        <div className="game-parent-note">
          <Headphones size={24} />
          <p>
            <strong>
              {t(
                language,
                'শোনা, দেখা, খেলা—সবই শেখা।',
                'Listening, looking, playing. It all helps us learn.',
              )}
            </strong>
            <span>
              {t(
                language,
                'ছোটদের সঙ্গে বসে শুরু করুন। মন ভরে গেলে বিরতি নিন।',
                'Start together with younger children. Take a break when they’ve had enough.',
              )}
            </span>
          </p>
        </div>
      </section>
    );
  return (
    <section className="game-page game-active-page">
      <div className="game-topbar">
        <button
          className="game-back"
          onClick={() => {
            dispatch({ type: 'lobby' });
          }}
        >
          <ChevronLeft size={19} />
          <span>{t(language, 'সব খেলা', 'All games')}</span>
        </button>
        <button
          className="game-icon-button"
          onClick={restart}
          aria-label={t(language, 'আবার শুরু করি', 'Start again')}
        >
          <RotateCcw size={19} />
        </button>
      </div>
      <div className="game-active-title">
        <div className="game-title-art" style={{ background: config.color }}>
          <GameArt kind={config.art} />
        </div>
        <div>
          <p className="game-eyebrow">{config.tag[language]}</p>
          <h1 ref={heading} tabIndex={-1}>
            {config.title[language]}
          </h1>
        </div>
        {hasLanguageChoice && (
          <div
            className="game-language-tabs"
            aria-label={t(language, 'যে ভাষায় অনুশীলন করব', 'Practice language')}
          >
            <button
              className={practiceLanguage === 'bn' ? 'is-active' : ''}
              onClick={() => changePracticeLanguage('bn')}
              aria-pressed={practiceLanguage === 'bn'}
            >
              বাংলা
            </button>
            <button
              className={practiceLanguage === 'en' ? 'is-active' : ''}
              onClick={() => changePracticeLanguage('en')}
              aria-pressed={practiceLanguage === 'en'}
            >
              English
            </button>
          </div>
        )}
      </div>
      {result ? (
        <div className="game-result">
          <div className="game-result-stars">
            <GameArt kind="flower" />
            <GameArt kind="star" />
            <GameArt kind="heart" />
          </div>
          <p className="game-eyebrow">
            {t(language, 'আরেকটু শিখে ফেললে!', 'A little more learned!')}
          </p>
          <h2 ref={resultHeading} tabIndex={-1}>
            {t(language, 'তোমার চেষ্টাটাই দারুণ।', 'Look what you discovered.')}
          </h2>
          <p>
            {t(
              language,
              'সবগুলো মিলিয়ে এই খেলাটি শেষ করেছ।',
              'You worked through every part and finished this game.',
            )}
          </p>
          <div className="game-result-summary">
            <Check size={20} />
            <span>
              {t(
                language,
                `${numberLabel(result.total, language)}টি অনুশীলন সম্পন্ন`,
                `${result.total} activities completed`,
              )}
            </span>
          </div>
          <p className="game-result-small">
            {t(
              language,
              'এই খেলার চর্চা অভিভাবকের অগ্রগতিতে দেখা যাবে।',
              'This game practice is now visible in parent progress.',
            )}
          </p>
          <div className="game-result-actions">
            <button className="game-primary" onClick={restart}>
              <RotateCcw size={18} />
              {t(language, 'আবার খেলি', 'Play again')}
            </button>
            <button
              className="game-secondary"
              onClick={() => {
                dispatch({ type: 'lobby' });
              }}
            >
              {t(language, 'অন্য খেলা দেখি', 'Discover another game')}
            </button>
          </div>
          <p className="game-break-note">
            {t(
              language,
              'চাইলে এবার একটু উঠে হাত-পা নেড়ে আসি!',
              'A little stretch break could feel nice now!',
            )}
          </p>
        </div>
      ) : (
        <div key={roundKey}>
          {selected === 'memory' ? (
            <MemoryGame {...engineProps} />
          ) : selected === 'matching' ? (
            <MatchingGame {...engineProps} />
          ) : (
            <ChoiceGame {...engineProps} questions={questions} />
          )}
        </div>
      )}
    </section>
  );
}

import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Volume2,
  Check,
  Play,
  RotateCcw,
  Star,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  CheckCircle2,
  Headphones,
} from 'lucide-react';
import type { ActivityProps, Lesson, Question, Story, Subject, Language } from '../../types';
import { lessons, stories } from '../../content/curriculum';
import { describeVisual } from '../../content/visualDescriptions';
import type { Profile } from '../../core/progress';
import { numberText } from '../../core/progress';
import { Mascot, SubjectArt } from '../../components/Artwork';
import { createQuizState, transitionQuiz, type QuizAction } from './quizState';
export const subjectLabels: Record<Subject, { bn: string; en: string }> = {
  bangla: { bn: 'বাংলা শিখি', en: 'Learn Bangla' },
  english: { bn: 'ইংরেজি শিখি', en: 'Learn English' },
  math: { bn: 'গণিতের মজা', en: 'Math adventures' },
  world: { bn: 'চারপাশের জগৎ', en: 'Our wonderful world' },
  writing: { bn: 'হাতের লেখা', en: 'Writing practice' },
  drawing: { bn: 'আঁকি ও রং করি', en: 'Art studio' },
  games: { bn: 'খেলার ঘর', en: 'Play & learn' },
  stories: { bn: 'গল্প ও ছড়া', en: 'Stories & rhymes' },
};
export function TopicPage({
  subject,
  language,
  level,
  profile,
  navigate,
}: {
  subject: Lesson['subject'];
  language: Language;
  level: ActivityProps['level'];
  profile: Profile;
  navigate: (path: string) => void;
}) {
  const bn = language === 'bn';
  const [filter, setFilter] = useState<'all' | 'todo' | 'done'>('all');
  const available = lessons.filter((l) => l.subject === subject && l.level <= level);
  const visible = available.filter(
    (l) =>
      filter === 'all' ||
      (filter === 'done' ? !!profile.completed[l.id] : !profile.completed[l.id]),
  );
  return (
    <section className="topic-page">
      <div className={`topic-hero tint-${subject}`}>
        <div>
          <div className="eyebrow">{bn ? 'দেখি · শুনি · নিজে করি' : 'LOOK · LISTEN · TRY'}</div>
          <h1>{subjectLabels[subject][language]}</h1>
          <p>
            {bn
              ? 'ছোট ছোট পাঠে, নিজের গতিতে। প্রতিটি নতুন চেষ্টাই শেখা।'
              : 'Little lessons, at your own pace. Every new try is learning.'}
          </p>
          <span className="soft-chip">
            {numberText(available.length, language)}{' '}
            {bn ? 'টি পাঠ তোমার জন্য' : 'lessons to explore'}
          </span>
        </div>
        <SubjectArt kind={subject} />
      </div>
      <div className="section-heading">
        <h2>{bn ? 'তোমার শেখার পথ' : 'Your learning path'}</h2>
        <div className="segmented" aria-label={bn ? 'পাঠের ধরন' : 'Lesson filter'}>
          {(['all', 'todo', 'done'] as const).map((f, i) => (
            <button key={f} onClick={() => setFilter(f)} aria-pressed={filter === f}>
              {
                (bn
                  ? ['সবগুলো', 'নতুন পাঠ', 'শেখা হয়েছে']
                  : ['All lessons', 'To explore', 'Completed'])[i]
              }
            </button>
          ))}
        </div>
      </div>
      <div className="lesson-grid">
        {visible.map((l) => (
          <button className="lesson-card" key={l.id} onClick={() => navigate(`/lesson/${l.id}`)}>
            <div className={`lesson-cover tint-${subject}`}>
              <span className="lesson-emoji" aria-hidden="true">
                {l.icon}
              </span>
              {profile.completed[l.id] && (
                <span className="done-tag">
                  <Check size={14} />
                  {bn ? 'শিখেছি' : 'Completed'}
                </span>
              )}
              <span className="lesson-level">
                {bn ? 'স্তর' : 'Level'} {numberText(l.level, language)}
              </span>
            </div>
            <div className="lesson-card-text">
              <h3>{l.title[language]}</h3>
              <p>{l.description[language]}</p>
              <div>
                <span>
                  <BookOpen size={14} />
                  {numberText(l.cards.length, language)} {bn ? 'টি ধাপ' : 'cards'}
                </span>
                <span className="lesson-play">
                  <Play size={15} fill="currentColor" />
                  {bn ? 'শুরু করি' : 'Let’s begin'}
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>
      {visible.length === 0 && (
        <div className="empty-state">
          <Mascot />
          <h3>{bn ? 'নতুন একটা পাঠ ঘুরে আসি?' : 'Ready to explore a new lesson?'}</h3>
          <button className="secondary-button" onClick={() => setFilter('all')}>
            {bn ? 'সব পাঠ দেখি' : 'See all lessons'}
          </button>
        </div>
      )}
    </section>
  );
}
export function Quiz({
  questions,
  language,
  speak,
  onDone,
  active = true,
}: {
  questions: Question[];
  language: Language;
  speak: ActivityProps['speak'];
  onDone: (correct: number, total: number) => void;
  active?: boolean;
}) {
  const [state, setState] = useState(createQuizState);
  // Update this boundary before callbacks/rendering so repeated events are idempotent.
  const currentState = useRef(state);
  const questionHeading = useRef<HTMLHeadingElement>(null);
  const { at, picked, missed, completed } = state;
  const bn = language === 'bn';
  const q = questions[at];
  useEffect(() => {
    if (active) questionHeading.current?.focus();
  }, [active, at]);

  const act = (action: QuizAction) => {
    if (!active) return;
    const previous = currentState.current;
    const next = transitionQuiz(previous, action, questions);
    if (previous === next) return;
    currentState.current = next;
    setState(next);
    if (next.completed) onDone(next.correctCount, questions.length);
    else if (action.type === 'answer')
      speak(
        action.choice === questions[previous.at].answer
          ? bn
            ? 'দারুণ! ঠিক হয়েছে।'
            : 'Lovely! You got it.'
          : bn
            ? 'আরেকবার চেষ্টা করে দেখি।'
            : 'Let’s try another one.',
        language,
      );
  };
  if (!q)
    return (
      <p role="status">
        {bn
          ? 'এই পাঠে এখন কোনো প্রশ্ন নেই। কার্ডগুলো আবার দেখে নিতে পারো।'
          : 'There are no questions in this lesson yet. You can review the cards.'}
      </p>
    );
  const correct = picked === q.answer;
  return (
    <div className="quiz-workspace">
      <div className="activity-progress">
        <span>{bn ? 'একটু খেলি' : 'Let’s practice'}</span>
        <span>
          {numberText(at + 1, language)} / {numberText(questions.length, language)}
        </span>
        <div className="progress-track">
          <i style={{ width: `${((at + 1) / questions.length) * 100}%` }} />
        </div>
      </div>
      <div className="quiz-question">
        <button
          className="sound-circle"
          onClick={() =>
            speak(
              q.audio ?? q.prompt[language],
              q.audio ? (/\p{Script=Bengali}/u.test(q.audio) ? 'bn' : 'en') : language,
            )
          }
          aria-label={bn ? 'প্রশ্নটি শোনো' : 'Listen to the question'}
        >
          <Volume2 />
        </button>
        {q.visual && (
          <div
            className="question-visual"
            role="img"
            aria-label={describeVisual(q.visual, language) ?? q.visual}
          >
            {q.visual}
          </div>
        )}
        <h2 ref={questionHeading} tabIndex={-1} id={`${q.id}-prompt`}>
          {q.prompt[language]}
        </h2>
        <p>{bn ? 'তোমার মনে হয় কোনটি?' : 'What do you think?'}</p>
      </div>
      <div className="answer-grid" role="group" aria-labelledby={`${q.id}-prompt`}>
        {q.choices.map((c, i) => (
          <button
            key={`${q.id}-${i}`}
            onClick={() => act({ type: 'answer', questionId: q.id, choice: i })}
            disabled={correct || missed.includes(i) || completed}
            className={`answer-button ${correct && i === q.answer ? 'answer-correct' : ''} ${missed.includes(i) ? 'answer-retry' : ''}`}
          >
            <span className="answer-label">{String.fromCharCode(65 + i)}</span>
            <span
              role={describeVisual(c, language) ? 'img' : undefined}
              aria-label={describeVisual(c, language)}
            >
              {c}
            </span>
            {correct && i === q.answer && <CheckCircle2 size={23} />}
          </button>
        ))}
      </div>
      <div className={`quiz-feedback ${picked !== null ? 'visible' : ''}`} role="status">
        {picked !== null && (
          <>
            <div>
              <Lightbulb size={22} />
              <span>
                {correct
                  ? (q.explanation?.[language] ??
                    (bn
                      ? 'তুমি পেরেছ! এবার পরেরটি দেখি।'
                      : 'You did it! Let’s explore the next one.'))
                  : bn
                    ? 'ভালো চেষ্টা! আরেকটি উত্তর বেছে দেখো।'
                    : 'Good try! Choose another answer.'}
              </span>
            </div>
            {correct && (
              <button
                className="primary-button"
                disabled={completed}
                onClick={() => act({ type: 'next', questionId: q.id })}
              >
                {at + 1 === questions.length
                  ? bn
                    ? 'শেখা শেষ করি'
                    : 'Finish lesson'
                  : bn
                    ? 'পরের প্রশ্ন'
                    : 'Next question'}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
export function LessonPage({
  lesson,
  language,
  speak,
  onComplete,
  navigate,
}: { lesson: Lesson; navigate: (p: string) => void } & ActivityProps) {
  const bn = language === 'bn';
  const [cardIndex, setCardIndex] = useState(0);
  const [view, setView] = useState<'learn' | 'quiz' | 'done'>('learn');
  const [score, setScore] = useState(0);
  const card = lesson.cards[cardIndex];
  const sayCard = () => {
    const voiceLanguage =
      lesson.subject === 'bangla' ? 'bn' : lesson.subject === 'english' ? 'en' : language;
    const spoken =
      voiceLanguage === 'en'
        ? (card.spokenEn ?? card.spoken ?? card.back)
        : (card.spoken ?? `${card.front}। ${card.back}`);
    speak(spoken, voiceLanguage);
  };
  return (
    <section className="lesson-page">
      <button className="back-link" onClick={() => navigate(`/learn/${lesson.subject}`)}>
        <ChevronLeft size={18} />
        {subjectLabels[lesson.subject][language]}
      </button>
      <div className="section-heading lesson-title">
        <div>
          <span className="eyebrow">{bn ? 'একটি ছোট্ট অভিযান' : 'A LITTLE ADVENTURE'}</span>
          <h1>{lesson.title[language]}</h1>
          <p>{lesson.description[language]}</p>
        </div>
        <span className={`subject-dot tint-${lesson.subject}`}>
          <BookOpen size={25} />
        </span>
      </div>
      {view === 'done' ? (
        <div className="completion-panel">
          <div className="celebration-stars">
            <Star />
            <Star />
            <Star />
          </div>
          <Mascot />
          <h2>{bn ? 'দারুণ, আরেকটু শিখে গেলে!' : 'Look at you learning!'}</h2>
          <p>
            {bn
              ? `${numberText(lesson.quiz.length, language)}টি প্রশ্নের ${numberText(score, language)}টি প্রথম চেষ্টায় পেরেছ। আবার অনুশীলন করতেও পারো।`
              : `You answered ${score} of ${lesson.quiz.length} on your first try. You can practice again whenever you like.`}
          </p>
          <div className="button-row">
            <button
              className="secondary-button"
              onClick={() => {
                setCardIndex(0);
                setView('learn');
              }}
            >
              <RotateCcw size={18} />
              {bn ? 'আবার দেখি' : 'Explore again'}
            </button>
            <button className="primary-button" onClick={() => navigate(`/learn/${lesson.subject}`)}>
              {bn ? 'নতুন পাঠ দেখি' : 'Explore more'}
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="lesson-mode">
            <button aria-pressed={view === 'learn'} onClick={() => setView('learn')}>
              <BookOpen size={18} />
              {bn ? 'দেখি ও শিখি' : 'Learn together'}
            </button>
            <button aria-pressed={view === 'quiz'} onClick={() => setView('quiz')}>
              <Play size={18} />
              {bn ? 'নিজে চেষ্টা করি' : 'Have a try'}
            </button>
          </div>
          <div hidden={view !== 'learn'}>
            <div className={`flashcard tint-${lesson.subject}`}>
              <div className="flashcard-top">
                <span>
                  {numberText(cardIndex + 1, language)} /{' '}
                  {numberText(lesson.cards.length, language)}
                </span>
                <button
                  className="sound-circle"
                  onClick={sayCard}
                  aria-label={bn ? 'উচ্চারণ শোনো' : 'Hear pronunciation'}
                >
                  <Volume2 size={22} />
                </button>
              </div>
              <div className="flashcard-content">
                <div className={`card-front ${card.front.length > 8 ? 'card-front-small' : ''}`}>
                  {card.front}
                </div>
                <div className="card-illustration" aria-hidden="true">
                  {card.emoji}
                </div>
              </div>
              <h2>{card.back}</h2>
              {card.detail && <p className="card-detail">{card.detail}</p>}
              <button className="listen-button" onClick={sayCard}>
                <Headphones size={18} />
                {bn ? 'আবার শুনি' : 'Listen again'}
              </button>
            </div>
            <div className="flashcard-navigation">
              <button
                className="secondary-button"
                disabled={cardIndex === 0}
                onClick={() => setCardIndex((n) => Math.max(0, n - 1))}
              >
                <ChevronLeft size={18} />
                {bn ? 'আগেরটি' : 'Previous'}
              </button>
              <span>{bn ? 'ধীরে ধীরে, নিজের মতো করে' : 'One little step at a time'}</span>
              <button
                className="primary-button"
                onClick={() => {
                  if (cardIndex + 1 === lesson.cards.length) setView('quiz');
                  else setCardIndex((n) => Math.min(lesson.cards.length - 1, n + 1));
                }}
              >
                {cardIndex + 1 === lesson.cards.length
                  ? bn
                    ? 'এবার খেলি'
                    : 'Let’s practice'
                  : bn
                    ? 'পরেরটি'
                    : 'Next'}
                <ChevronRight size={18} />
              </button>
            </div>
            <div className="letter-rail" aria-label={bn ? 'পাঠের কার্ড' : 'Lesson cards'}>
              {lesson.cards.map((c, i) => (
                <button
                  className={i === cardIndex ? 'selected' : ''}
                  key={c.id}
                  onClick={() => setCardIndex(i)}
                  aria-label={`${c.front} — ${c.back}`}
                  aria-pressed={i === cardIndex}
                >
                  {c.front.length > 5 ? c.emoji : c.front}
                </button>
              ))}
            </div>
          </div>
          <div hidden={view !== 'quiz'}>
            <Quiz
              key={lesson.id}
              questions={lesson.quiz}
              language={language}
              speak={speak}
              active={view === 'quiz'}
              onDone={(correct, total) => {
                setScore(correct);
                onComplete({
                  id: lesson.id,
                  subject: lesson.subject,
                  title: lesson.title.bn,
                  correct,
                  total,
                });
                setView('done');
              }}
            />
          </div>
        </>
      )}
    </section>
  );
}
export function StoriesPage({
  language,
  level,
  navigate,
  profile,
}: {
  language: Language;
  level: ActivityProps['level'];
  navigate: (s: string) => void;
  profile: Profile;
}) {
  const bn = language === 'bn';
  const [filter, setFilter] = useState<'all' | 'story' | 'rhyme'>('all');
  const eligible = stories.filter(
    (s) => s.level <= level && (filter === 'all' || s.kind === filter),
  );
  return (
    <section>
      <div className="topic-hero tint-stories">
        <div>
          <span className="eyebrow">{bn ? 'কল্পনার দরজা খুলে যাক' : 'MAKE ROOM FOR WONDER'}</span>
          <h1>{bn ? 'গল্পের ছোট্ট পৃথিবী' : 'A little world of stories'}</h1>
          <p>{bn ? 'টুকির সঙ্গে পড়ি, শুনি, ভাবি।' : 'Read, listen and wonder with Tuki.'}</p>
        </div>
        <Mascot />
      </div>
      <div className="section-heading">
        <h2>{bn ? 'আজ কোনটা পড়ব?' : 'What shall we read?'}</h2>
        <div className="segmented">
          {(['all', 'story', 'rhyme'] as const).map((x, i) => (
            <button key={x} aria-pressed={filter === x} onClick={() => setFilter(x)}>
              {(bn ? ['সবগুলো', 'গল্প', 'ছড়া'] : ['All', 'Stories', 'Rhymes'])[i]}
            </button>
          ))}
        </div>
      </div>
      <div className="story-grid">
        {eligible.map((s, i) => (
          <button className="story-card" key={s.id} onClick={() => navigate(`/story/${s.id}`)}>
            <div className={`story-cover story-cover-${i % 4}`}>
              <span aria-hidden="true">{s.emoji}</span>
              <span className="soft-chip">
                {s.kind === 'story' ? (bn ? 'গল্প' : 'Story') : bn ? 'ছড়া' : 'Rhyme'}
              </span>
            </div>
            <div>
              <h3>{s.title[language]}</h3>
              <p>{s.moral[language]}</p>
              <span className="lesson-play">
                {profile.completed[s.id] ? <Check size={17} /> : <BookOpen size={17} />}{' '}
                {bn ? 'একসঙ্গে পড়ি' : 'Read together'}
              </span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
export function StoryPage({
  story,
  language,
  speak,
  onComplete,
  navigate,
}: { story: Story; navigate: (p: string) => void } & ActivityProps) {
  const bn = language === 'bn';
  const [view, setView] = useState<'read' | 'quiz' | 'done'>('read');
  const [score, setScore] = useState(0);
  const isRhyme = story.kind === 'rhyme';
  return (
    <section className="story-reader">
      <button className="back-link" onClick={() => navigate('/stories')}>
        <ChevronLeft size={18} />
        {subjectLabels.stories[language]}
      </button>
      {view !== 'done' ? (
        <>
          <div className="story-reader-hero">
            <span aria-hidden="true">{story.emoji}</span>
            <div className="eyebrow">
              {story.kind === 'story'
                ? bn
                  ? 'টুকির নিজস্ব গল্প'
                  : 'AN ORIGINAL TUKI STORY'
                : bn
                  ? 'টুকির নিজস্ব ছড়া'
                  : 'AN ORIGINAL TUKI RHYME'}
            </div>
            <h1>{story.title[language]}</h1>
          </div>
          <div className="lesson-mode">
            <button aria-pressed={view === 'read'} onClick={() => setView('read')}>
              <BookOpen size={18} />
              {bn ? 'পড়ি ও শুনি' : 'Read & listen'}
            </button>
            <button aria-pressed={view === 'quiz'} onClick={() => setView('quiz')}>
              <Play size={18} />
              {bn ? 'ভাবি ও উত্তর দিই' : 'Think & answer'}
            </button>
          </div>
          <div hidden={view !== 'read'}>
            <div className="story-paper" lang={language}>
              {story.paragraphs.map((p, i) => (
                <div className="story-paragraph" key={i}>
                  <p>{p[language]}</p>
                  <button
                    className="sound-circle"
                    onClick={() => speak(p[language], language)}
                    aria-label={
                      bn ? `${numberText(i + 1, language)} নম্বর অংশ শুনি` : `Listen to part ${i + 1}`
                    }
                  >
                    <Volume2 size={20} />
                  </button>
                </div>
              ))}
              <div className="story-moral">
                <Lightbulb />
                <p>{story.moral[language]}</p>
              </div>
            </div>
            <button className="primary-button story-next" onClick={() => setView('quiz')}>
              {isRhyme
                ? bn
                  ? 'ছড়াটা নিয়ে একটু ভাবি'
                  : 'Let’s think about the rhyme'
                : bn
                  ? 'গল্পটা নিয়ে একটু ভাবি'
                  : 'Let’s think about the story'}
            </button>
          </div>
          <div hidden={view !== 'quiz'}>
            <Quiz
              key={story.id}
              questions={story.questions}
              language={language}
              speak={speak}
              active={view === 'quiz'}
              onDone={(correct, total) => {
                setScore(correct);
                onComplete({
                  id: story.id,
                  subject: 'stories',
                  title: story.title.bn,
                  correct,
                  total,
                });
                setView('done');
              }}
            />
          </div>
        </>
      ) : (
        <div className="completion-panel">
          <Mascot />
          <h2>
            {isRhyme
              ? bn
                ? 'তোমার সঙ্গে ছড়া পড়ে মজা হলো!'
                : 'What a lovely rhyme time!'
              : bn
                ? 'তোমার সঙ্গে গল্প করে মজা হলো!'
                : 'What a lovely story time!'}
          </h2>
          <p>{story.moral[language]}</p>
          <p>
            {bn
              ? `${numberText(story.questions.length, language)}টি প্রশ্নের ${numberText(score, language)}টি প্রথম চেষ্টায় পেরেছ।`
              : `You answered ${score} of ${story.questions.length} on your first try.`}
          </p>
          <div className="button-row">
            <button className="secondary-button" onClick={() => setView('read')}>
              <RotateCcw size={18} />
              {bn ? 'আবার পড়ি' : 'Read again'}
            </button>
            <button className="primary-button" onClick={() => navigate('/stories')}>
              {bn ? 'আরও পড়ি' : 'Read more'}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

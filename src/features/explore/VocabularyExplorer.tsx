import { useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  Headphones,
  Lightbulb,
  RotateCcw,
  Search,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import type { ActivityProps, Language } from '../../types';
import { numberText } from '../../core/progress';
import { playAnimalSound, stopAudio } from '../../core/audio';
import { animalSoundForItem } from '../../content/animalSounds';
import {
  vocabularyCategories,
  vocabularyItems,
  type VocabularyCategory,
  type VocabularyItem,
} from '../../content/vocabulary';
import BodyMap from './BodyMap';
import {
  newVocabularyPractice,
  transitionVocabularyPractice,
  vocabularyQuestions,
  vocabularySearch,
  type PracticeAction,
  type PracticeDirection,
  type VocabularyPractice,
  type VocabularyQuestion,
} from './practice';
import './explore.css';

interface PracticeSession {
  categoryId: string;
  direction: PracticeDirection;
  questions: VocabularyQuestion[];
  state: VocabularyPractice;
}
interface Props extends ActivityProps {
  initialCategory?: string;
  initialItemId?: string;
}
const itemById = new Map(vocabularyItems.map((item) => [item.id, item]));

function CategoryCard({
  category,
  language,
  onClick,
}: {
  category: VocabularyCategory;
  language: Language;
  onClick: () => void;
}) {
  const count = vocabularyItems.filter((item) => item.categoryId === category.id).length;
  return (
    <button
      className="explore-category-card"
      style={{ '--explore-color': category.color } as CSSProperties}
      onClick={onClick}
    >
      <span className="explore-category-art" aria-hidden="true">
        <i />
        <span>{category.emoji}</span>
      </span>
      <span className="explore-category-copy">
        <strong>{category.title[language]}</strong>
        <span>{category.description[language]}</span>
        <small>
          <BookOpen size={15} />
          {numberText(count, language)} {language === 'bn' ? 'টি শব্দ' : 'words'}
        </small>
      </span>
    </button>
  );
}

export default function VocabularyExplorer({
  language,
  level,
  speak,
  onComplete,
  initialCategory,
  initialItemId,
}: Props) {
  const bn = language === 'bn';
  const initial = vocabularyCategories.find((category) => category.id === initialCategory) ?? null;
  const initialItem = vocabularyItems.find(
    (item) => item.id === initialItemId && item.categoryId === initial?.id,
  );
  const [categoryId, setCategoryId] = useState<string | null>(initial?.id ?? null);
  const [selectedId, setSelectedId] = useState<string | null>(initialItem?.id ?? null);
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<'learn' | 'practice'>('learn');
  const [slow, setSlow] = useState(false);
  const [quiz, setQuiz] = useState<PracticeSession | null>(null);
  const quizRef = useRef<PracticeSession | null>(null);
  const runs = useRef<Record<string, number>>({});
  const heading = useRef<HTMLHeadingElement>(null);
  const learningHeading = useRef<HTMLHeadingElement>(null);
  const category = vocabularyCategories.find((candidate) => candidate.id === categoryId) ?? null;
  const items = vocabularyItems.filter((item) => item.categoryId === categoryId);
  const selected = items.find((item) => item.id === selectedId) ?? items[0];
  const animalSound = selected ? animalSoundForItem(selected.id) : undefined;
  const sharedSymbol = selected
    ? items.some((item) => item.id !== selected.id && item.emoji === selected.emoji)
    : false;
  const at = selected ? items.indexOf(selected) : 0;
  const searched = query.trim() ? vocabularySearch(vocabularyItems, query) : [];
  const question = quiz?.questions[quiz.state.at];
  const questionItem = question ? itemById.get(question.itemId) : undefined;
  const promptLanguage: Language = quiz?.direction === 'bn-en' ? 'bn' : 'en';
  const answerLanguage: Language = promptLanguage === 'bn' ? 'en' : 'bn';
  const solved = !!question && quiz?.state.picked === question.itemId;

  useEffect(() => {
    heading.current?.focus();
  }, [categoryId, mode, quiz?.state.at, quiz?.state.completed]);

  useEffect(() => {
    // The spoken name or fact must not continue over a different learning card.
    stopAudio();
  }, [categoryId, selected?.id, mode, quiz?.state.at, quiz?.state.completed]);

  const chooseCategory = (id: string | null, itemId?: string) => {
    if (id !== categoryId) {
      quizRef.current = null;
      setQuiz(null);
    }
    setCategoryId(id);
    setSelectedId(itemId ?? null);
    setMode('learn');
    setQuery('');
  };
  const chooseItem = (item: VocabularyItem, focusCard = false) => {
    const cameFromSearch = query.trim().length > 0;
    if (item.categoryId !== categoryId) chooseCategory(item.categoryId, item.id);
    else {
      setSelectedId(item.id);
      setMode('learn');
      setQuery('');
    }
    if (cameFromSearch || focusCard) requestAnimationFrame(() => learningHeading.current?.focus());
  };
  const listen = (text: string, voiceLanguage: Language) => speak(text, voiceLanguage, { slow });
  const beginPractice = (direction: PracticeDirection) => {
    if (!category) return;
    const run = runs.current[category.id] ?? 0;
    const questions = vocabularyQuestions(items, run);
    if (!questions.length) return;
    runs.current[category.id] = run + 1;
    const next = { categoryId: category.id, direction, questions, state: newVocabularyPractice() };
    quizRef.current = next;
    setQuiz(next);
    setMode('practice');
  };
  const act = (action: PracticeAction) => {
    const current = quizRef.current;
    if (!current || mode !== 'practice' || !category) return;
    const state = transitionVocabularyPractice(current.state, action, current.questions);
    if (state === current.state) return;
    const next = { ...current, state };
    quizRef.current = next;
    setQuiz(next);
    if (state.completed)
      onComplete({
        id: `vocabulary-${current.categoryId}-match`,
        subject: 'world',
        title: `${category.title[language]} · ${bn ? 'শব্দ মেলাই' : 'Word match'}`,
        correct: state.correct,
        total: current.questions.length,
      });
  };

  return (
    <section className="explore-page">
      <header className={`explore-hero ${category ? 'is-compact' : ''}`}>
        <div>
          <div className="explore-eyebrow">
            <Sparkles size={17} />
            {bn ? 'দেখি · শুনি · বলি · মেলাই' : 'LOOK · LISTEN · SAY · MATCH'}
          </div>
          <h1 ref={mode === 'learn' ? heading : undefined} tabIndex={-1}>
            {category ? category.title[language] : bn ? 'শব্দের রঙিন জগৎ' : 'A world of new words'}
          </h1>
          <p>
            {category
              ? category.description[language]
              : bn
                ? 'পশুপাখি থেকে নিজের শরীর—ছবির সঙ্গে বাংলা ও ইংরেজি শিখি।'
                : 'From animals and birds to our own bodies—explore words in Bangla and English.'}
          </p>
          {!category && (
            <div className="explore-hero-facts">
              <span>
                {numberText(vocabularyCategories.length, language)} {bn ? 'টি বিষয়' : 'topics'}
              </span>
              <span>
                {numberText(vocabularyItems.length, language)} {bn ? 'টি শব্দ' : 'words'}
              </span>
              <span>{bn ? 'দুই ভাষায় শেখা' : 'Two languages'}</span>
            </div>
          )}
        </div>
        <div className="explore-hero-art" aria-hidden="true">
          <span>{category?.emoji ?? '🦜'}</span>
          <i>{category ? 'Aa' : 'অ'}</i>
          <b>{category ? 'অ' : 'Aa'}</b>
        </div>
      </header>

      <div className="explore-toolbar">
        {category && (
          <button className="explore-link-button" onClick={() => chooseCategory(null)}>
            <BookOpen size={18} />
            {bn ? 'সব বিষয়' : 'All topics'}
          </button>
        )}
        <label className="explore-search">
          <Search size={19} aria-hidden="true" />
          <span className="sr-only">
            {bn ? 'বাংলা বা ইংরেজিতে শব্দ খুঁজুন' : 'Search words in Bangla or English'}
          </span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={bn ? 'গরু, পাখি, চোখ… খুঁজে দেখি' : 'Search cow, bird, eye…'}
          />
          {query && (
            <button onClick={() => setQuery('')} aria-label={bn ? 'খোঁজা মুছি' : 'Clear search'}>
              <X size={19} />
            </button>
          )}
        </label>
        {category && (
          <label className="explore-category-select">
            <span className="sr-only">{bn ? 'বিষয় বেছে নিই' : 'Choose a topic'}</span>
            <select value={category.id} onChange={(event) => chooseCategory(event.target.value)}>
              {vocabularyCategories.map((candidate) => (
                <option key={candidate.id} value={candidate.id}>
                  {candidate.title[language]}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {query.trim() ? (
        <section
          className="explore-search-results"
          aria-label={bn ? 'খুঁজে পাওয়া শব্দ' : 'Search results'}
        >
          <h2>
            {numberText(searched.length, language)} {bn ? 'টি শব্দ পাওয়া গেছে' : 'words found'}
          </h2>
          {searched.length ? (
            <div className="explore-word-grid">
              {searched.map((item) => (
                <button key={item.id} onClick={() => chooseItem(item)}>
                  <span aria-hidden="true">{item.emoji}</span>
                  <strong lang="bn">{item.name.bn}</strong>
                  <small lang="en">{item.name.en}</small>
                </button>
              ))}
            </div>
          ) : (
            <div className="explore-empty">
              <Search size={32} />
              <h3>{bn ? 'এই শব্দটি পাইনি' : 'No matching word yet'}</h3>
              <p>
                {bn
                  ? 'ছোট করে নাম লিখে চেষ্টা করো, অথবা সব বিষয় ঘুরে দেখো।'
                  : 'Try a shorter name, or explore all the topics.'}
              </p>
              <button className="explore-button" onClick={() => setQuery('')}>
                {bn ? 'বিষয়গুলো দেখি' : 'Explore the topics'}
              </button>
            </div>
          )}
        </section>
      ) : !category || !selected ? (
        <>
          <div className="explore-section-heading">
            <h2>{bn ? 'কোন জগৎটি ঘুরে দেখবে?' : 'What would you like to explore?'}</h2>
            <p>
              {bn
                ? 'সব বিষয় খোলা আছে। নিজের গতিতে বেছে নাও।'
                : 'Every topic is open. Choose at your own pace.'}
            </p>
          </div>
          <div className="explore-category-grid">
            {vocabularyCategories.map((candidate) => (
              <CategoryCard
                key={candidate.id}
                category={candidate}
                language={language}
                onClick={() => chooseCategory(candidate.id)}
              />
            ))}
          </div>
          <aside className="explore-parent-note">
            <Lightbulb size={22} />
            <p>
              {bn
                ? 'একসঙ্গে কয়েকটি শব্দই যথেষ্ট। ছবি দেখে নাম বলি, আশপাশে খুঁজি, তারপর ছোট্ট অনুশীলন করি।'
                : 'A few words at a time are enough. Name the picture, find it around you, then try a short matching activity.'}
            </p>
          </aside>
        </>
      ) : (
        <>
          <div className="explore-mode-row">
            <div
              className="explore-mode-buttons"
              role="group"
              aria-label={bn ? 'শেখার ধরন' : 'Learning activity'}
            >
              <button aria-pressed={mode === 'learn'} onClick={() => setMode('learn')}>
                <BookOpen size={18} />
                {bn ? 'দেখি ও শিখি' : 'Look & learn'}
              </button>
              <button aria-pressed={mode === 'practice'} onClick={() => setMode('practice')}>
                <CheckCircle2 size={18} />
                {bn ? 'শব্দ মেলাই' : 'Match the words'}
              </button>
            </div>
            <button
              className="explore-slow"
              aria-pressed={slow}
              onClick={() => setSlow((value) => !value)}
            >
              <Headphones size={17} />
              {bn ? 'আস্তে শুনি' : 'Slower voice'}
              <span aria-hidden="true">{slow ? '✓' : ''}</span>
            </button>
          </div>

          {mode === 'learn' ? (
            <>
              <div className={`explore-learning-card ${categoryId === 'body' ? 'has-body' : ''}`}>
                <div
                  className="explore-illustration"
                  style={{ '--explore-color': category.color } as CSSProperties}
                >
                  {categoryId === 'body' ? (
                    <BodyMap
                      items={items}
                      selected={selected}
                      language={language}
                      onSelect={chooseItem}
                    />
                  ) : (
                    <>
                      <span className="explore-card-number">
                        {numberText(at + 1, language)} / {numberText(items.length, language)}
                      </span>
                      <div
                        className="explore-word-art"
                        role="img"
                        aria-label={
                          sharedSymbol
                            ? `${category.title[language]} — ${bn ? 'সাধারণ চিহ্ন' : 'general symbol'}`
                            : `${selected.name.bn} / ${selected.name.en}`
                        }
                      >
                        <span>{selected.emoji}</span>
                        <i />
                        <b />
                      </div>
                      <span className="explore-picture-caption">
                        {sharedSymbol
                          ? bn
                            ? 'সাধারণ চিহ্ন—নির্দিষ্ট প্রজাতি বা বস্তুর ছবি নয়।'
                            : 'A general symbol, not an exact species or object picture.'
                          : category.title[language]}
                      </span>
                    </>
                  )}
                </div>
                <div className="explore-word-detail">
                  <span className="explore-level">
                    {selected.level <= level
                      ? bn
                        ? 'তোমার স্তরে চর্চা করি'
                        : 'Practice at your level'
                      : bn
                        ? 'বড়দের সঙ্গে আরও শিখি'
                        : 'Explore with a grown-up'}
                  </span>
                  {animalSound && (
                    <button
                      className="explore-animal-call"
                      onClick={() => void playAnimalSound(animalSound.id, language)}
                      aria-label={`${selected.name[language]} — ${bn ? 'আসল ডাক শুনি' : 'hear its real call'}`}
                    >
                      <Volume2 size={20} />
                      {bn ? 'আসল ডাক শুনি' : 'Hear its real call'}
                    </button>
                  )}
                  <div className="explore-name-block">
                    <span className="explore-language-label">বাংলা</span>
                    <h2 lang="bn" ref={learningHeading} tabIndex={-1}>
                      {selected.name.bn}
                    </h2>
                    <button
                      className="explore-listen"
                      onClick={() => listen(selected.name.bn, 'bn')}
                      aria-label={`${selected.name.bn} — ${bn ? 'বাংলা নাম শুনি' : 'listen in Bangla'}`}
                    >
                      <Volume2 size={20} />
                      {bn ? 'বাংলা নাম শুনি' : 'Listen in Bangla'}
                    </button>
                  </div>
                  <div className="explore-name-block is-english">
                    <span className="explore-language-label" lang="en">
                      English
                    </span>
                    <h2 lang="en">{selected.name.en}</h2>
                    <button
                      className="explore-listen"
                      onClick={() => listen(selected.name.en, 'en')}
                      aria-label={`${selected.name.en} — ${bn ? 'ইংরেজি নাম শুনি' : 'listen in English'}`}
                    >
                      <Volume2 size={20} />
                      {bn ? 'ইংরেজি নাম শুনি' : 'Listen in English'}
                    </button>
                  </div>
                  <div className="explore-facts">
                    <h3>
                      <Lightbulb size={18} />
                      {bn ? 'একটু জেনে নিই' : 'A little discovery'}
                    </h3>
                    <div>
                      <p lang="bn">{selected.fact.bn}</p>
                      <button
                        onClick={() => listen(selected.fact.bn, 'bn')}
                        aria-label={bn ? 'বাংলা বাক্য শুনি' : 'Listen to the Bangla sentence'}
                      >
                        <Volume2 size={18} />
                        <span>{bn ? 'বাক্য শুনি' : 'Bangla sentence'}</span>
                      </button>
                    </div>
                    <div>
                      <p lang="en">{selected.fact.en}</p>
                      <button
                        onClick={() => listen(selected.fact.en, 'en')}
                        aria-label={bn ? 'ইংরেজি বাক্য শুনি' : 'Listen to the English sentence'}
                      >
                        <Volume2 size={18} />
                        <span>{bn ? 'Sentence শুনি' : 'English sentence'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              <div className="explore-card-navigation">
                <button disabled={at === 0} onClick={() => setSelectedId(items[at - 1].id)}>
                  {bn ? 'আগের শব্দ' : 'Previous word'}
                </button>
                <span>
                  {numberText(at + 1, language)} / {numberText(items.length, language)}
                </span>
                <button
                  disabled={at === items.length - 1}
                  onClick={() => setSelectedId(items[at + 1].id)}
                >
                  {bn ? 'পরের শব্দ' : 'Next word'}
                </button>
              </div>
              <div className="explore-section-heading">
                <h2>
                  {categoryId === 'body'
                    ? bn
                      ? 'কোন অঙ্গটি চিনবে?'
                      : 'Which body part will you explore?'
                    : bn
                      ? 'সব শব্দ একসঙ্গে'
                      : 'All the words together'}
                </h2>
                <p>
                  {bn
                    ? 'যেকোনো নাম বেছে আবার দেখি ও শুনি।'
                    : 'Choose any name to look and listen again.'}
                </p>
              </div>
              <div
                className="explore-word-grid is-picker"
                role="group"
                aria-label={bn ? 'শব্দ বেছে নিই' : 'Choose a word'}
              >
                {items.map((item) => (
                  <button
                    key={item.id}
                    aria-pressed={item.id === selected.id}
                    onClick={() => chooseItem(item, true)}
                  >
                    <span aria-hidden="true">{item.emoji}</span>
                    <strong lang="bn">{item.name.bn}</strong>
                    <small lang="en">{item.name.en}</small>
                  </button>
                ))}
              </div>
              <aside className="explore-practice-invite">
                <div>
                  <h3>{bn ? 'এবার একটু মিলিয়ে দেখি?' : 'Ready to match a few words?'}</h3>
                  <p>
                    {bn
                      ? 'ছয়টি ছোট প্রশ্ন। কোনো সময়ের তাড়া নেই।'
                      : 'Six little questions. There is no timer.'}
                  </p>
                </div>
                <button className="explore-button" onClick={() => setMode('practice')}>
                  {bn ? 'অনুশীলন করি' : 'Let’s practice'}
                </button>
              </aside>
            </>
          ) : !quiz ? (
            <div className="explore-practice-intro">
              <span className="explore-intro-art" aria-hidden="true">
                {category.emoji}
              </span>
              <h2 ref={heading} tabIndex={-1}>
                {bn ? 'দুই ভাষায় নাম মেলাই' : 'Match names across languages'}
              </h2>
              <p>
                {bn
                  ? 'একটি নাম দেখো, অন্য ভাষায় তার সঙ্গী বেছে নাও। চাইলে মাঝখানে কার্ডগুলো আবার দেখে আসতে পারো।'
                  : 'Look at a name and choose its partner in the other language. You can return to the learning cards at any time.'}
              </p>
              <div className="explore-direction-choices">
                <button onClick={() => beginPractice('en-bn')}>
                  <span lang="en">English</span>
                  <span>{bn ? 'দেখে বাংলা মেলাই' : 'Match with Bangla'}</span>
                </button>
                <button onClick={() => beginPractice('bn-en')}>
                  <span lang="bn">বাংলা</span>
                  <span>{bn ? 'দেখে English মেলাই' : 'Match with English'}</span>
                </button>
              </div>
              <small>
                {bn
                  ? 'সাহায্য নিয়ে শেখাও শেখা। ফল দেখায় প্রথম চেষ্টায় কতটি মিলেছে।'
                  : 'Learning with help counts too. The result shows how many matched on the first try.'}
              </small>
            </div>
          ) : quiz.state.completed ? (
            <div className="explore-result">
              <CheckCircle2 size={54} />
              <h2 ref={heading} tabIndex={-1}>
                {bn ? 'আজকের অনুশীলন শেষ!' : 'You finished this practice!'}
              </h2>
              <p>
                {numberText(quiz.state.correct, language)} /{' '}
                {numberText(quiz.questions.length, language)}{' '}
                {bn ? 'টি প্রথম চেষ্টায় মিলেছে।' : 'matched on the first try.'}
              </p>
              <p>
                {bn
                  ? 'বাকি শব্দগুলো আবার দেখলেই আরও চেনা হবে। তোমার চেষ্টাটি রাখা হয়েছে।'
                  : 'Revisit the other words to get to know them better. Your practice has been saved.'}
              </p>
              <div className="explore-result-actions">
                <button className="explore-button" onClick={() => beginPractice(quiz.direction)}>
                  <RotateCcw size={18} />
                  {bn ? 'আরও ছয়টি করি' : 'Try another six'}
                </button>
                <button className="explore-link-button" onClick={() => setMode('learn')}>
                  <BookOpen size={18} />
                  {bn ? 'শব্দগুলো আবার দেখি' : 'Review the words'}
                </button>
              </div>
            </div>
          ) : question && questionItem ? (
            <div className="explore-quiz">
              <div className="explore-quiz-progress">
                <span>{bn ? 'নামটির সঙ্গী খুঁজি' : 'Find the matching name'}</span>
                <span>
                  {numberText(quiz.state.at + 1, language)} /{' '}
                  {numberText(quiz.questions.length, language)}
                </span>
                <progress
                  aria-label={bn ? 'অনুশীলনের অগ্রগতি' : 'Practice progress'}
                  value={quiz.state.at}
                  max={quiz.questions.length}
                />
              </div>
              <h2 ref={heading} tabIndex={-1}>
                {answerLanguage === 'bn'
                  ? bn
                    ? 'বাংলায় কোন নামটি মেলে?'
                    : 'Which Bangla name matches?'
                  : bn
                    ? 'ইংরেজিতে কোন নামটি মেলে?'
                    : 'Which English name matches?'}
              </h2>
              <div className="explore-quiz-prompt">
                <span aria-hidden="true">{questionItem.emoji}</span>
                <strong lang={promptLanguage}>{questionItem.name[promptLanguage]}</strong>
                <button
                  onClick={() => listen(questionItem.name[promptLanguage], promptLanguage)}
                  aria-label={bn ? 'এই নামটি শুনি' : 'Listen to this name'}
                >
                  <Volume2 size={22} />
                </button>
              </div>
              <div className="explore-answer-grid">
                {question.choices.map((id) => {
                  const item = itemById.get(id)!;
                  const picked = quiz.state.picked === id;
                  return (
                    <button
                      key={id}
                      className={picked ? (solved ? 'is-correct' : 'is-retry') : ''}
                      disabled={solved || quiz.state.tried.includes(id)}
                      onClick={() => act({ type: 'answer', questionId: question.id, itemId: id })}
                    >
                      <span lang={answerLanguage}>{item.name[answerLanguage]}</span>
                      {picked && solved && <Check size={21} aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
              <div className={`explore-quiz-feedback ${solved ? 'is-correct' : ''}`} role="status">
                {quiz.state.picked
                  ? solved
                    ? bn
                      ? 'ঠিক মিলেছে! এবার পরেরটি দেখি।'
                      : 'That matches! Ready for the next one?'
                    : bn
                      ? 'এই নামটি মেলেনি। অন্যটি বেছে আবার চেষ্টা করো।'
                      : 'That name does not match. Choose another and try again.'
                  : bn
                    ? 'সময় নিয়ে ভাবো। এখানে তাড়াহুড়ো নেই।'
                    : 'Take your time. There is no rush.'}
              </div>
              {solved && (
                <button
                  className="explore-button"
                  onClick={() => act({ type: 'next', questionId: question.id })}
                >
                  {quiz.state.at === quiz.questions.length - 1
                    ? bn
                      ? 'ফল দেখি'
                      : 'See my result'
                    : bn
                      ? 'পরেরটি করি'
                      : 'Next question'}
                </button>
              )}
            </div>
          ) : (
            <p role="status">
              {bn ? 'কার্ডগুলো দেখে আবার শুরু করি।' : 'Review the cards and start again.'}
            </p>
          )}
        </>
      )}
    </section>
  );
}

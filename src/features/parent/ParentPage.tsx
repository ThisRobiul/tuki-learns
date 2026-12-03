import { useRef, useState } from 'react';
import {
  BookOpen,
  Clock,
  Download,
  FileUp,
  Plus,
  Printer,
  ShieldCheck,
  Star,
  Trash2,
  Check,
  RefreshCw,
} from 'lucide-react';
import type { AppState, Profile } from '../../core/progress';
import {
  accuracyFor,
  blankProfile,
  downloadFile,
  localDay,
  numberText,
  parseState,
  totalStars,
} from '../../core/progress';
import type { Level, Subject } from '../../types';
import { subjectLabels } from '../learning/LearningPages';
import Modal from '../../components/Modal';
import './parent-results.css';
import { prepareBackupRestore } from './backup';
import { removeProfile } from './profile-actions';
import {
  activityPresentation,
  filterActivity,
  needsMorePractice,
  recentActivityResults,
  type ActivityFilter,
} from './activity-results';
interface Props {
  state: AppState;
  profile: Profile;
  setState: React.Dispatch<React.SetStateAction<AppState>>;
  addProfile: (name: string, level: Level, avatar: string) => void;
  setLevel: (level: Level) => void;
  navigate: (p: string) => void;
}
const avatars: Record<string, string> = { rabbit: '🐰', fox: '🦊', bear: '🐻', cat: '🐱' };
export default function ParentPage({
  state,
  profile,
  setState,
  addProfile,
  setLevel,
  navigate,
}: Props) {
  const language = state.settings.language;
  const bn = language === 'bn';
  const [add, setAdd] = useState(false);
  const [confirm, setConfirm] = useState<'reset' | 'remove' | null>(null);
  const [name, setName] = useState('');
  const [level, setNewLevel] = useState<Level>(1);
  const [avatar, setAvatar] = useState('rabbit');
  const [message, setMessage] = useState('');
  const [imported, setImported] = useState<AppState | null>(null);
  const [importName, setImportName] = useState('');
  const [importBusy, setImportBusy] = useState(false);
  const [restoreOnlineVoice, setRestoreOnlineVoice] = useState(false);
  const importVersion = useRef(0);
  const [showAllResults, setShowAllResults] = useState(false);
  const [resultFilter, setResultFilter] = useState<ActivityFilter>('all');
  const input = useRef<HTMLInputElement>(null);
  const completed = Object.values(profile.completed);
  const recentResults = recentActivityResults(completed);
  const filteredResults = recentResults.filter((record) => filterActivity(record, resultFilter));
  const visibleResults = showAllResults ? filteredResults : filteredResults.slice(0, 6);
  const practiceActivity = (record: (typeof completed)[number]) => {
    const activity = activityPresentation(record, language);
    if (activity.level && activity.level !== profile.level) setLevel(activity.level);
    navigate(activity.route);
  };
  const today = profile.dailySeconds[localDay()] ?? 0;
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - 6 + i);
    return {
      label: d.toLocaleDateString(bn ? 'bn-BD' : 'en-GB', { weekday: 'short' }),
      minutes: Math.floor((profile.dailySeconds[localDay(d)] ?? 0) / 60),
      day: localDay(d),
    };
  });
  const max = Math.max(state.settings.dailyLimit, ...days.map((d) => d.minutes), 1);
  const review = recentResults.filter(needsMorePractice);
  const importFile = async (file: File) => {
    const version = ++importVersion.current;
    setImported(null);
    setMessage('');
    if (file.size > 2_000_000) {
      setMessage(bn ? 'ফাইলটি ২ MB-এর বেশি বড়।' : 'The backup is larger than 2 MB.');
      return;
    }
    setImportBusy(true);
    try {
      const value = parseState(JSON.parse(await file.text()));
      if (version !== importVersion.current) return;
      if (!value) throw new Error('Invalid');
      setImportName(file.name);
      setRestoreOnlineVoice(false);
      setImported(value);
    } catch {
      if (version === importVersion.current)
        setMessage(bn ? 'এটি টুকির সঠিক ব্যাকআপ ফাইল নয়।' : 'This is not a valid Tuki backup.');
    } finally {
      if (version === importVersion.current) setImportBusy(false);
    }
  };
  return (
    <section className="parent-page">
      <div className="page-intro">
        <span className="eyebrow">
          {bn ? 'ছোট ছোট চেষ্টার বড় গল্প' : 'LITTLE EFFORTS, LOVELY PROGRESS'}
        </span>
        <h1>{bn ? 'অভিভাবকের জানালা' : 'The grown-ups’ corner'}</h1>
        <p>
          {bn
            ? 'শিশু কতটা চেষ্টা করছে দেখুন, নিজের গতিতে শিখতে উৎসাহ দিন।'
            : 'Celebrate their efforts and help them learn at their own pace.'}
        </p>
      </div>
      <div className="privacy-note">
        <ShieldCheck size={23} />
        <p>
          {bn
            ? 'অগ্রগতি এই ব্রাউজারেই থাকে। কোনো নাম, ছবি বা ইমেইল দেওয়ার প্রয়োজন নেই।'
            : 'Progress stays in this browser. No real name, photo or email is needed.'}
        </p>
      </div>
      <div className="profile-strip">
        {state.profiles.map((p) => (
          <button
            key={p.id}
            aria-pressed={p.id === profile.id}
            onClick={() => setState((s) => ({ ...s, activeProfile: p.id }))}
          >
            <span>{avatars[p.avatar]}</span>
            <span>{p.nickname === 'ছোট্ট বন্ধু' && !bn ? 'Little friend' : p.nickname}</span>
            {p.id === profile.id && <Check size={17} />}
          </button>
        ))}
        {state.profiles.length < 6 && (
          <button className="add-profile" onClick={() => setAdd(true)}>
            <Plus size={20} />
            {bn ? 'আরেকটি প্রোফাইল' : 'Add profile'}
          </button>
        )}
      </div>
      <div className="stats-grid">
        <div className="stat-card">
          <BookOpen />
          <span>{bn ? 'সম্পন্ন কার্যক্রম' : 'Activities completed'}</span>
          <strong>{numberText(completed.length, language)}</strong>
        </div>
        <div className="stat-card">
          <Star />
          <span>{bn ? 'শেখার স্টার' : 'Learning stars'}</span>
          <strong>{numberText(totalStars(profile), language)}</strong>
        </div>
        <div className="stat-card">
          <Clock />
          <span>{bn ? 'আজ সক্রিয় শেখার সময়' : 'Active learning today'}</span>
          <strong>
            {numberText(Math.floor(today / 60), language)} <small>{bn ? 'মিনিট' : 'min'}</small>
          </strong>
        </div>
        <div className="stat-card">
          <RefreshCw />
          <span>{bn ? 'আবার চর্চা করা যায়' : 'Ready for more practice'}</span>
          <strong>{numberText(review.length, language)}</strong>
        </div>
      </div>
      <div className="parent-grid">
        <div className="panel">
          <div className="section-heading">
            <h2>{bn ? 'এই সপ্তাহে শেখা' : 'A week of learning'}</h2>
            <span className="muted">{bn ? 'সক্রিয় সময়' : 'Active minutes'}</span>
          </div>
          <div className="week-chart">
            {days.map((d) => (
              <div key={d.day} className={d.day === localDay() ? 'today' : ''}>
                <span>{numberText(d.minutes, language)}</span>
                <div className="week-bar">
                  <i
                    style={{ height: `${Math.max(d.minutes ? 5 : 1, (d.minutes / max) * 100)}%` }}
                  />
                </div>
                <span>{d.label}</span>
              </div>
            ))}
          </div>
          <p className="caption">
            {bn
              ? 'পাঠ, গেম বা অনুশীলনে সক্রিয় থাকার সময় গণনা হয়। নিষ্ক্রিয় ট্যাবের সময় যোগ হয় না।'
              : 'Time counts while a learning activity is open and recently used. Hidden or idle tabs do not add learning time.'}
          </p>
        </div>
        <div className="panel">
          <h2>{bn ? 'পাঠ ও শব্দচর্চার ফল' : 'Lesson & vocabulary results'}</h2>
          {(['bangla', 'english', 'math', 'world'] as Subject[]).map((subject) => {
            const pct = accuracyFor(profile, subject);
            return (
              <div className="skill-row" key={subject}>
                <div>
                  <span>{subjectLabels[subject][language]}</span>
                  <strong>
                    {pct === null
                      ? bn
                        ? 'এখনো শুরু হয়নি'
                        : 'Not started'
                      : `${numberText(pct, language)}%`}
                  </strong>
                </div>
                <div className={`progress-track progress-${subject}`}>
                  <i style={{ width: `${pct ?? 0}%` }} />
                </div>
              </div>
            );
          })}
          <p className="caption">
            {bn
              ? 'এই চারটি শতাংশ বিষয়ভিত্তিক কুইজ ও শব্দচর্চার সেরা রাউন্ডে প্রথমবার সঠিক উত্তরের অনুপাত। নতুন শব্দচর্চা চারপাশের জগৎ বিষয়ের অন্তর্ভুক্ত। গেমসহ সব কার্যক্রমের ফল নিচে আছে। এটি কোনো মানসম্মত দক্ষতা পরীক্ষা নয়।'
              : 'These four percentages show first-try accuracy from the best saved quizzes and vocabulary practice. Picture-dictionary practice belongs to Our wonderful world. Results for all activities, including games, are below. This is practice feedback, not a standardized assessment.'}
          </p>
        </div>
      </div>
      <section className="panel parent-results-panel" aria-labelledby="parent-results-heading">
        <div className="parent-results-heading">
          <div>
            <h2 id="parent-results-heading">{bn ? 'কার্যক্রমের ফল' : 'Activity results'}</h2>
            <p>
              {bn
                ? 'পাঠ, খেলা ও সৃজনশীল চর্চা—সাম্প্রতিক কাজগুলো আগে।'
                : 'Lessons, games and creative practice, with recent activities first.'}
            </p>
          </div>
          <div className="parent-results-actions">
            <label className="parent-results-filter">
              <span>{bn ? 'কার্যক্রমের ধরন' : 'Activity type'}</span>
              <select
                value={resultFilter}
                onChange={(event) => {
                  setResultFilter(event.target.value as ActivityFilter);
                  setShowAllResults(false);
                }}
              >
                {(['all', 'lessons', 'games', 'creative', 'stories'] as const).map(
                  (filter, index) => (
                    <option key={filter} value={filter}>
                      {
                        (bn
                          ? ['সব কার্যক্রম', 'পাঠ ও শব্দচর্চা', 'শেখার খেলা', 'লেখা ও আঁকা', 'গল্প ও ছড়া']
                          : [
                              'All activities',
                              'Lessons & vocabulary',
                              'Learning games',
                              'Writing & drawing',
                              'Stories & rhymes',
                            ])[index]
                      }
                    </option>
                  ),
                )}
              </select>
            </label>
            {filteredResults.length > 6 && (
              <button
                className="secondary-button"
                aria-expanded={showAllResults}
                aria-controls="parent-activity-results"
                onClick={() => setShowAllResults((shown) => !shown)}
              >
                {showAllResults
                  ? bn
                    ? 'সাম্প্রতিক ৬টি দেখি'
                    : 'Show recent 6'
                  : bn
                    ? `সব ${numberText(filteredResults.length, language)}টি দেখি`
                    : `Show all ${filteredResults.length}`}
              </button>
            )}
          </div>
        </div>
        {visibleResults.length ? (
          <ul className="parent-result-list" id="parent-activity-results">
            {visibleResults.map((result) => {
              const activity = activityPresentation(result, language);
              return (
                <li className="parent-result-row" key={result.id}>
                  <div className="parent-result-title">
                    <strong>{activity.title || subjectLabels[result.subject][language]}</strong>
                    <span>
                      {subjectLabels[result.subject][language]}
                      {activity.level
                        ? ` · ${bn ? 'স্তর' : 'Level'} ${numberText(activity.level, language)}`
                        : ''}
                      {activity.practiceLanguage
                        ? ` · ${activity.practiceLanguage === 'bn' ? 'বাংলা' : 'English'}`
                        : ''}
                    </span>
                    <button
                      className="parent-practice-button"
                      onClick={() => practiceActivity(result)}
                    >
                      <RefreshCw size={15} />
                      {activity.level && activity.level !== profile.level
                        ? bn
                          ? `স্তর ${numberText(activity.level, language)}-এ আবার চর্চা`
                          : `Practice at level ${activity.level}`
                        : bn
                          ? 'আবার চর্চা করি'
                          : 'Practice again'}
                    </button>
                  </div>
                  <dl className="parent-result-details">
                    <div>
                      <dt>
                        {activity.metric === 'practice'
                          ? bn
                            ? 'চর্চায় অংশগ্রহণ'
                            : 'Practice participation'
                          : activity.metric === 'validated-strokes'
                            ? bn
                              ? 'যাচাইকৃত রেখা'
                              : 'Validated strokes'
                            : bn
                              ? 'সেরা ফল · প্রথম চেষ্টায়'
                              : 'Best result · first try'}
                      </dt>
                      <dd>
                        {activity.metric === 'practice'
                          ? bn
                            ? 'সম্পন্ন'
                            : 'Completed'
                          : `${numberText(result.correct, language)} / ${numberText(result.total, language)}`}
                      </dd>
                    </div>
                    <div>
                      <dt>{bn ? 'সম্পন্ন চেষ্টা' : 'Completed attempts'}</dt>
                      <dd>{numberText(result.attempts, language)}</dd>
                    </div>
                  </dl>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="parent-results-empty">
            {bn
              ? 'এই বিভাগে কার্যক্রম শেষ করলে তার ফল এখানে দেখা যাবে। অন্য বিভাগও বেছে দেখতে পারেন।'
              : 'Completed activities in this category will appear here. You can also choose another category.'}
          </p>
        )}
        {completed.length > 0 && (
          <p className="caption">
            {bn
              ? 'কুইজ ও শব্দ মেলানোর খেলায় সেরা রাউন্ডের প্রথম চেষ্টার ফল থাকে। মনে রাখার খেলায় কার্ডের অবস্থান জানা না থাকায় নম্বর দেওয়া হয় না; পুরোনো রাউন্ডও শুধু চর্চা হিসেবে দেখানো হয়। লেখায় আবার চেষ্টা করে গ্রহণ করা রেখাও গণনা হয়। চেষ্টা হলো কার্যক্রমটি কতবার সম্পন্ন করেছে।'
              : 'Quizzes and matching games show first-try results from the best saved run. Hidden-card memory discovery involves chance, so both new and older memory rounds show participation, not an accuracy score. Writing counts accepted strokes, including retries. Attempts count completed runs.'}
          </p>
        )}
      </section>
      <div className="panel parent-controls">
        <h2>{bn ? 'শিশুর শেখার ব্যবস্থা' : 'Make learning feel right'}</h2>
        <label htmlFor="profile-level">{bn ? 'বয়স ও শেখার স্তর' : 'Age and learning level'}</label>
        <select
          id="profile-level"
          value={profile.level}
          onChange={(e) => setLevel(Number(e.target.value) as Level)}
        >
          <option value="1">{bn ? '৩–৪ বছর · নতুন বন্ধু' : 'Ages 3–4 · Little explorers'}</option>
          <option value="2">{bn ? '৫–৬ বছর · কৌতূহলী বন্ধু' : 'Ages 5–6 · Curious learners'}</option>
          <option value="3">{bn ? '৭–৯ বছর · চৌকস বন্ধু' : 'Ages 7–9 · Growing thinkers'}</option>
        </select>
        <p className="caption">
          {bn
            ? 'বয়স কেবল শুরু করার সহায়তা। প্রয়োজন হলে সহজ বা পরের স্তর বেছে নিতে পারেন।'
            : 'Ages are a starting point. Choose a different level when it fits your child.'}
        </p>
        <div className="range-row">
          <label htmlFor="daily-limit">
            {bn ? 'দিনের শেখার সীমা' : 'Daily learning limit'}{' '}
            <strong>
              {numberText(state.settings.dailyLimit, language)} {bn ? 'মিনিট' : 'minutes'}
            </strong>
          </label>
          <input
            id="daily-limit"
            type="range"
            min="5"
            max="60"
            step="5"
            value={state.settings.dailyLimit}
            onChange={(e) =>
              setState((s) => ({
                ...s,
                settings: { ...s.settings, dailyLimit: Number(e.target.value) },
              }))
            }
          />
        </div>
        <div className="range-row">
          <label htmlFor="break-after">
            {bn ? 'বিরতি মনে করিয়ে দেবে' : 'Remind us to take a break'}{' '}
            <strong>
              {numberText(state.settings.breakAfter, language)} {bn ? 'মিনিট পর' : 'minutes'}
            </strong>
          </label>
          <input
            id="break-after"
            type="range"
            min="3"
            max="20"
            step="1"
            value={state.settings.breakAfter}
            onChange={(e) =>
              setState((s) => ({
                ...s,
                settings: { ...s.settings, breakAfter: Number(e.target.value) },
              }))
            }
          />
        </div>
        <div className="button-row">
          <button className="secondary-button" onClick={() => navigate('/settings')}>
            {bn ? 'শব্দ ও অন্যান্য সেটিংস' : 'Sound & other settings'}
          </button>
        </div>
      </div>
      {review.length > 0 && (
        <div className="panel">
          <h2>{bn ? 'আরেকটু চর্চা করলে ভালো হয়' : 'A little more practice may help'}</h2>
          <div className="review-list">
            {review.slice(0, 8).map((record) => {
              const activity = activityPresentation(record, language);
              return (
                <div className="parent-review-row" key={record.id}>
                  <span>{activity.title}</span>
                  <span>
                    {numberText(record.correct, language)} / {numberText(record.total, language)}
                  </span>
                  <button
                    className="parent-practice-button"
                    onClick={() => practiceActivity(record)}
                  >
                    <RefreshCw size={15} />
                    {activity.level && activity.level !== profile.level
                      ? bn
                        ? `স্তর ${numberText(activity.level, language)}-এ চর্চা`
                        : `Practice level ${activity.level}`
                      : bn
                        ? 'একসঙ্গে চেষ্টা করি'
                        : 'Try together'}
                  </button>
                </div>
              );
            })}
          </div>
          <p className="caption">
            {bn
              ? 'চাপ না দিয়ে একসঙ্গে আবার চেষ্টা করুন। আগের চেয়ে উন্নতি হলেই অগ্রগতি।'
              : 'Try again together, without pressure. Improving on an earlier attempt is progress.'}
          </p>
        </div>
      )}
      <div className="panel data-panel">
        <h2>{bn ? 'রিপোর্ট ও সংরক্ষণ' : 'Reports & backups'}</h2>
        <div className="button-row">
          <button className="secondary-button" onClick={() => window.print()}>
            <Printer size={18} />
            {bn ? 'রিপোর্ট প্রিন্ট' : 'Print report'}
          </button>
          <button
            className="secondary-button"
            onClick={() =>
              downloadFile(
                new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }),
                `tuki-backup-${localDay()}.json`,
              )
            }
          >
            <Download size={18} />
            {bn ? 'ব্যাকআপ রাখুন' : 'Export backup'}
          </button>
          <button
            className="secondary-button"
            disabled={importBusy}
            onClick={() => input.current?.click()}
          >
            <FileUp size={18} />
            {importBusy
              ? bn
                ? 'ফাইল পড়া হচ্ছে…'
                : 'Reading backup…'
              : bn
                ? 'ব্যাকআপ ফেরান'
                : 'Restore backup'}
          </button>
          <input
            hidden
            ref={input}
            type="file"
            accept="application/json,.json"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void importFile(f);
              e.target.value = '';
            }}
          />
        </div>
        <p className="caption">
          {bn
            ? 'এই ব্যাকআপে প্রোফাইল, শেখার ফল ও সেটিংস থাকে। আঁকা ছবিগুলো স্টুডিও থেকে আলাদাভাবে ডাউনলোড করুন। ব্রাউজারের ডেটা মুছে দিলে স্থানীয় তথ্যও মুছে যাবে।'
            : 'This backup contains profiles, learning results and settings. Download artwork separately from the studio. Clearing browser data removes local information.'}
        </p>
        <div className="button-row">
          <button className="text-danger" onClick={() => setConfirm('reset')}>
            <RefreshCw size={16} />
            {bn ? 'এই প্রোফাইলের অগ্রগতি মুছুন' : 'Reset this profile’s progress'}
          </button>
          {state.profiles.length > 1 && (
            <button className="text-danger" onClick={() => setConfirm('remove')}>
              <Trash2 size={16} />
              {bn ? 'এই প্রোফাইল মুছুন' : 'Delete this profile'}
            </button>
          )}
        </div>
        {message && <p role="status">{message}</p>}
      </div>
      <div className="print-report">
        <h1>টুকি · Tuki — {bn ? 'শেখার রিপোর্ট' : 'Learning report'}</h1>
        <p>
          {profile.nickname} · {localDay()}
        </p>
        <p>
          {bn ? 'স্তর' : 'Level'} {profile.level} · {bn ? 'সম্পন্ন কার্যক্রম' : 'Activities'}{' '}
          {completed.length} · {bn ? 'স্টার' : 'Stars'} {totalStars(profile)}
        </p>
        <table>
          <thead>
            <tr>
              <th>{bn ? 'কার্যক্রম' : 'Activity'}</th>
              <th>{bn ? 'সেরা সংরক্ষিত ফল' : 'Best saved result'}</th>
              <th>{bn ? 'চেষ্টা' : 'Attempts'}</th>
            </tr>
          </thead>
          <tbody>
            {recentResults.map((record) => {
              const activity = activityPresentation(record, language);
              return (
                <tr key={record.id}>
                  <td>{activity.title}</td>
                  <td>
                    {activity.metric === 'practice'
                      ? bn
                        ? 'চর্চায় অংশগ্রহণ'
                        : 'Practice participation'
                      : `${numberText(record.correct, language)} / ${numberText(record.total, language)}${activity.metric === 'validated-strokes' ? (bn ? ' যাচাইকৃত রেখা' : ' validated strokes') : ''}`}
                  </td>
                  <td>{numberText(record.attempts, language)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p>
          {bn
            ? 'কুইজ ও মেলানোর খেলায় প্রথম চেষ্টার সেরা ফল। মনে রাখার পুরোনো ও নতুন রাউন্ড চর্চায় অংশগ্রহণ হিসেবে দেখানো হয়। লেখায় আবার চেষ্টা করে গ্রহণ করা রেখাও গণনা হয়। এটি আনুষ্ঠানিক শিক্ষাগত মূল্যায়ন নয়।'
            : 'Quizzes and matching games show the best first-try result. New and older memory rounds show practice participation. Writing counts accepted strokes, including retries. This is not a formal educational assessment.'}
        </p>
      </div>
      {add && (
        <Modal title={bn ? 'নতুন ছোট্ট বন্ধু' : 'A new little friend'} onClose={() => setAdd(false)}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addProfile(name, level, avatar);
              setAdd(false);
              setName('');
            }}
          >
            <label htmlFor="nickname">{bn ? 'ডাকনাম (ঐচ্ছিক)' : 'Nickname (optional)'}</label>
            <input
              id="nickname"
              maxLength={24}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={bn ? 'যেমন: ছোট্ট বন্ধু' : 'For example: Little friend'}
            />
            <p className="caption">
              {bn ? 'আসল নাম ব্যবহার করার প্রয়োজন নেই।' : 'No real name is needed.'}
            </p>
            <div className="avatar-options">
              {Object.entries(avatars).map(([key, value]) => (
                <button
                  type="button"
                  key={key}
                  aria-label={key}
                  aria-pressed={avatar === key}
                  onClick={() => setAvatar(key)}
                >
                  {value}
                </button>
              ))}
            </div>
            <label htmlFor="new-level">{bn ? 'শেখার স্তর' : 'Learning level'}</label>
            <select
              id="new-level"
              value={level}
              onChange={(e) => setNewLevel(Number(e.target.value) as Level)}
            >
              <option value="1">৩–৪ / 3–4</option>
              <option value="2">৫–৬ / 5–6</option>
              <option value="3">৭–৯ / 7–9</option>
            </select>
            <button className="primary-button">{bn ? 'প্রোফাইল তৈরি' : 'Create profile'}</button>
          </form>
        </Modal>
      )}
      {confirm && (
        <Modal title={bn ? 'মুছে ফেলতে চান?' : 'Remove this data?'} onClose={() => setConfirm(null)}>
          <p>
            {bn
              ? 'এই ব্রাউজারে এই প্রোফাইলের তথ্য মুছে যাবে। আগে ব্যাকআপ রাখলে পরে ফিরিয়ে আনা যাবে।'
              : 'This removes this profile’s data in this browser. Export a backup first if you want to restore it later.'}
          </p>
          {confirm === 'remove' && state.profiles.length < 2 && (
            <p role="status">
              {bn
                ? 'অন্তত একটি প্রোফাইল রাখতে হবে। প্রোফাইল রেখে শুধু অগ্রগতি মুছতে চাইলে ফিরে গিয়ে অগ্রগতি মুছুন।'
                : 'Keep at least one profile. To keep this profile and clear its progress, go back and choose Reset this profile’s progress.'}
            </p>
          )}
          <div className="button-row">
            <button className="secondary-button" onClick={() => setConfirm(null)}>
              {bn ? 'ফিরে যাই' : 'Keep data'}
            </button>
            <button
              className="danger-button"
              disabled={confirm === 'remove' && state.profiles.length < 2}
              onClick={() => {
                setState((s) => {
                  if (confirm === 'reset')
                    return {
                      ...s,
                      profiles: s.profiles.map((p) =>
                        p.id === profile.id ? blankProfile(p.id, p.nickname, p.level, p.avatar) : p,
                      ),
                    };
                  return removeProfile(s, profile.id);
                });
                setConfirm(null);
              }}
            >
              {bn ? 'মুছে ফেলুন' : 'Delete data'}
            </button>
          </div>
        </Modal>
      )}
      {imported && (
        <Modal
          title={bn ? 'ব্যাকআপ ফিরিয়ে আনবেন?' : 'Restore this backup?'}
          onClose={() => setImported(null)}
        >
          <p>
            {bn
              ? `“${importName}” ফাইলের ${numberText(imported.profiles.length, language)}টি প্রোফাইল, শেখার ফল এবং অ্যাপের সেটিংস দিয়ে বর্তমান তথ্য প্রতিস্থাপিত হবে। আগে বর্তমান ব্যাকআপ রেখে নিতে পারেন।`
              : `“${importName}” will replace current profiles, learning results and app settings with this backup’s ${imported.profiles.length} profiles. You can export the current backup first.`}
          </p>
          <ul className="parent-backup-preview">
            {imported.profiles.map((saved) => (
              <li key={saved.id}>
                <span>
                  {avatars[saved.avatar]} {saved.nickname}
                </span>
                <span>
                  {bn ? 'স্তর' : 'Level'} {numberText(saved.level, language)} ·{' '}
                  {numberText(Object.keys(saved.completed).length, language)}{' '}
                  {bn ? 'কার্যক্রম' : 'activities'}
                </span>
              </li>
            ))}
          </ul>
          {imported.settings.remoteVoice && (
            <label className="parent-backup-voice">
              <input
                type="checkbox"
                checked={restoreOnlineVoice}
                onChange={(event) => setRestoreOnlineVoice(event.target.checked)}
              />
              <span>
                {bn
                  ? 'অনলাইন ভয়েসের অনুমতিও ফিরিয়ে আনুন। এতে পাঠের লেখা ডিভাইসের ভয়েস সেবাদাতার কাছে যেতে পারে।'
                  : 'Also restore permission for online voices. Lesson text may be sent to the device’s voice provider.'}
              </span>
            </label>
          )}
          <div className="button-row">
            <button className="secondary-button" onClick={() => setImported(null)}>
              {bn ? 'বাতিল' : 'Cancel'}
            </button>
            <button
              className="primary-button"
              onClick={() => {
                setState(prepareBackupRestore(imported, restoreOnlineVoice));
                setImported(null);
                setMessage(
                  bn ? 'ব্যাকআপের তথ্য এখন ব্যবহার করা হচ্ছে।' : 'The backup data is now loaded.',
                );
              }}
            >
              {bn ? 'ব্যাকআপ ফিরিয়ে আনুন' : 'Restore backup'}
            </button>
          </div>
        </Modal>
      )}
    </section>
  );
}

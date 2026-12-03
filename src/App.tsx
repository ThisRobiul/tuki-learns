import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  Clock,
  Gamepad2,
  Globe2,
  Home,
  Leaf,
  Maximize,
  Menu,
  Palette,
  PencilLine,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
  WifiOff,
  X,
  Flower2,
  Play,
  Heart,
  Compass,
} from 'lucide-react';
import { useAppState } from './core/useAppState';
import {
  configureAudio,
  playSuccess,
  speak,
  stopAudio,
  subscribeAudio,
  type AudioStatus,
} from './core/audio';
import { usePwa } from './core/pwa';
import { requestNavigation } from './core/navigation';
import { createRouteHistory } from './core/routeHistory';
import { localDay, numberText, totalStars } from './core/progress';
import type { Profile } from './core/progress';
import type { CompletionEvent, Language, Level, Subject } from './types';
import { lessons } from './content/curriculum';
import { vocabularyCategories, vocabularyItems } from './content/vocabulary';
import './explore-home.css';
import { HeroScene, Mascot, SubjectArt } from './components/Artwork';
import Modal from './components/Modal';
import ParentGate from './components/ParentGate';
import { AchievementsPage, InfoPage, SettingsPage } from './components/SupportingPages';
import { subjectLabels } from './features/learning/LearningPages';
const LearningPage = lazy(() => import('./features/learning/LearningRouter'));
const GamesPage = lazy(() => import('./features/games/GamesPage'));
const WritingStudio = lazy(() => import('./features/studio/WritingStudio'));
const DrawingStudio = lazy(() => import('./features/studio/DrawingStudio'));
const ParentPage = lazy(() => import('./features/parent/ParentPage'));
const VocabularyExplorer = lazy(() => import('./features/explore/VocabularyExplorer'));
function getRoute() {
  try {
    return decodeURIComponent(location.hash.slice(1) || '/home');
  } catch {
    return '/404';
  }
}
const ageLabels: Record<Level, [string, string]> = {
  1: ['৩–৪ বছর', 'Ages 3–4'],
  2: ['৫–৬ বছর', 'Ages 5–6'],
  3: ['৭–৯ বছর', 'Ages 7–9'],
};
const navItems = [
  { path: '/home', icon: Home, bn: 'আমার শেখার ঘর', en: 'My learning home' },
  { path: '/learn/bangla', icon: BookOpen, bn: 'শেখার বিষয়', en: 'Learning subjects' },
  { path: '/explore', icon: Compass, bn: 'ছবিতে নতুন শব্দ', en: 'Picture dictionary' },
  { path: '/writing', icon: PencilLine, bn: 'হাতের লেখা', en: 'Writing practice' },
  { path: '/drawing', icon: Palette, bn: 'আঁকি ও রং করি', en: 'Art studio' },
  { path: '/games', icon: Gamepad2, bn: 'খেলার ঘর', en: 'Play & learn' },
  { path: '/stories', icon: BookOpen, bn: 'গল্প ও ছড়া', en: 'Stories & rhymes' },
  { path: '/achievements', icon: Award, bn: 'আমার অর্জন', en: 'My achievements' },
];
const homeSubjects: [Subject, string, string][] = [
  ['bangla', 'বর্ণ, শব্দ আর মিষ্টি ছড়া', 'Letters, words & little rhymes'],
  ['english', 'ABC থেকে নতুন নতুন শব্দ', 'From ABC to new words'],
  ['math', 'গুনব, মিলাব, মজা করব', 'Count, solve & discover'],
  ['writing', 'আঙুলে আঙুলে লিখতে শিখি', 'Little strokes, lovely letters'],
  ['drawing', 'কল্পনায় লাগুক রঙের ছোঁয়া', 'A little color, a lot of wonder'],
  ['world', 'কৌতূহলে চিনব পৃথিবী', 'Big discoveries for little minds'],
];
function HomePage({
  language,
  profile,
  navigate,
  start,
}: {
  language: Language;
  profile: Profile;
  navigate: (s: string) => void;
  start: () => void;
}) {
  const bn = language === 'bn';
  const list = lessons.filter((l) => l.level <= profile.level);
  const next = list.find((l) => !profile.completed[l.id]) ?? list[0];
  const done = Object.keys(profile.completed).length;
  const completedLessons = list.filter((l) => profile.completed[l.id]).length;
  const age = ageLabels[profile.level][bn ? 0 : 1];
  return (
    <>
      <div className="greeting-row">
        <div>
          <div className="eyebrow">
            <span className="tiny-sun">✦</span>{' '}
            {bn ? 'একটি সুন্দর দিন, নতুন কিছু শেখার' : 'A LOVELY DAY TO LEARN SOMETHING NEW'}
          </div>
          <h1>
            {bn ? 'হ্যালো, ছোট্ট বন্ধু!' : 'Hello, little explorer!'}{' '}
            <span className="greeting-wave" aria-hidden="true">
              ☀
            </span>
          </h1>
          <p>{bn ? 'চলো, আজ মজার কিছু শিখি।' : 'Let’s fill today with a little wonder.'}</p>
        </div>
        <button className="level-chip" onClick={start}>
          <span className="level-flower">
            <Flower2 size={21} />
          </span>
          <span>
            {age}
            <small>{bn ? 'তোমার শেখার স্তর' : 'Your learning level'}</small>
          </span>
        </button>
      </div>
      <section className="home-hero">
        <div className="hero-copy">
          <span className="hero-kicker">
            <Sparkles size={16} />
            {bn ? 'শেখা হোক আনন্দের' : 'A WORLD OF HAPPY LITTLE DISCOVERIES'}
          </span>
          <h2>
            {bn ? (
              <>
                <span>একটু খেলি,</span>
                <br />
                অনেক <em>শিখি!</em>
              </>
            ) : (
              <>
                A little play.
                <br />A world of <em>learning.</em>
              </>
            )}
          </h2>
          <p>
            {bn
              ? 'বর্ণ, সংখ্যা, রং আর গল্পের জগতে—টুকি আছে তোমার সঙ্গে।'
              : 'Letters, numbers, colors and stories. Your curious little world starts here.'}
          </p>
          <button className="primary-button hero-button" onClick={start}>
            <Play size={18} fill="currentColor" />
            {bn ? 'শেখা শুরু করি' : 'Let’s start learning'}
          </button>
          <div className="hero-footnote">
            <span>
              <ShieldCheck size={14} />
              {bn ? 'নিরাপদ শেখার পরিবেশ' : 'A thoughtful learning space'}
            </span>
            <span>
              <Heart size={14} />
              {bn ? 'সবার জন্য বিনামূল্যে' : 'Free for every little mind'}
            </span>
          </div>
        </div>
        <HeroScene />
      </section>
      <section className="home-discovery" aria-labelledby="discovery-heading">
        <div className="section-heading">
          <div>
            <span className="discovery-kicker">
              {bn ? 'বাংলা ও ইংরেজি একসঙ্গে' : 'BANGLA & ENGLISH TOGETHER'}
            </span>
            <h2 id="discovery-heading">
              {bn ? 'দেখি, শুনি, চিনে নিই' : 'See it. Hear it. Know it.'}
            </h2>
            <p>
              {bn
                ? 'পশুপাখি, নিজের শরীর আর চেনা জিনিসের নাম শিখি।'
                : 'Meet animals, explore your body and name the world around you.'}
            </p>
          </div>
          <button className="secondary-button" onClick={() => navigate('/explore')}>
            <Compass size={18} />
            {bn ? 'সব বিভাগ দেখি' : 'Explore every topic'}
          </button>
        </div>
        <div className="discovery-links">
          {vocabularyCategories
            .filter((category) =>
              ['animals', 'birds', 'body', 'fruits', 'vehicles', 'objects'].includes(category.id),
            )
            .map((category) => (
              <button key={category.id} onClick={() => navigate(`/explore/${category.id}`)}>
                <span className="discovery-emoji" aria-hidden="true">
                  {category.emoji}
                </span>
                <strong>{category.title[language]}</strong>
                <small>
                  {numberText(
                    vocabularyItems.filter((item) => item.categoryId === category.id).length,
                    language,
                  )}{' '}
                  {bn ? 'টি পরিচিতি' : 'discoveries'}
                </small>
              </button>
            ))}
        </div>
        <p className="discovery-total">
          {numberText(vocabularyCategories.length, language)} {bn ? 'টি বিভাগ' : 'topics'} ·{' '}
          {numberText(vocabularyItems.length, language)}{' '}
          {bn ? 'টি বাংলা–ইংরেজি পরিচিতি' : 'bilingual discoveries'} ·{' '}
          {bn ? 'নাম শুনি, কাজ জানি, মিল খুঁজি' : 'Listen, discover, match'}
        </p>
      </section>
      <section className="subjects-section">
        <div className="section-heading">
          <div>
            <h2>{bn ? 'আজ কী শিখতে চাও?' : 'What would you like to explore?'}</h2>
            <p>
              {bn
                ? 'তোমার পছন্দের জগতে একটুখানি ঘুরে আসি।'
                : 'Pick a little adventure that feels like you.'}
            </p>
          </div>
          <span className="section-note">{bn ? '৬টি রঙিন জগৎ' : '6 worlds of wonder'}</span>
        </div>
        <div className="subject-grid">
          {homeSubjects.map(([key, descBn, descEn]) => (
            <button
              className={`subject-card tint-${key}`}
              key={key}
              onClick={() =>
                navigate(key === 'writing' || key === 'drawing' ? `/${key}` : `/learn/${key}`)
              }
            >
              <div className="subject-card-copy">
                <h3>{subjectLabels[key][language]}</h3>
                <p>{bn ? descBn : descEn}</p>
                <span>
                  {key === 'writing' || key === 'drawing'
                    ? bn
                      ? 'নিজে করি'
                      : 'Let’s create'
                    : `${numberText(lessons.filter((l) => l.subject === key && l.level <= profile.level).length, language)} ${bn ? 'টি পাঠ' : 'lessons'}`}
                  <span className="round-play">
                    <Play size={10} fill="currentColor" />
                  </span>
                </span>
              </div>
              <SubjectArt kind={key} />
            </button>
          ))}
        </div>
      </section>
      <div className="home-lower-grid">
        <section className="daily-adventure panel">
          <div className="section-heading">
            <h2>{bn ? 'আজকের ছোট্ট অভিযান' : 'Your next little adventure'}</h2>
            <span className="soft-chip">
              <Clock size={13} />
              {bn ? 'নিজের গতিতে' : 'At your own pace'}
            </span>
          </div>
          <p className="section-description">
            {bn
              ? 'একটু শিখি, একটু খেলি, তারপর বিশ্রাম।'
              : 'A little learning, a little play, then a lovely break.'}
          </p>
          <div className="adventure-list">
            <button onClick={() => navigate(`/lesson/${next.id}`)}>
              <div className="adventure-icon peach">
                <BookOpen size={23} />
              </div>
              <div>
                <strong>{next.title[language]}</strong>
                <small>{bn ? 'দেখে শুনে নতুন কিছু শিখি' : 'Look, listen and discover'}</small>
              </div>
              <span className="small-action">
                <Play size={16} fill="currentColor" />
              </span>
            </button>
            <button onClick={() => navigate('/games')}>
              <div className="adventure-icon lavender">
                <Gamepad2 size={23} />
              </div>
              <div>
                <strong>{bn ? 'একটি মজার খেলা' : 'A playful little challenge'}</strong>
                <small>{bn ? 'খেলতে খেলতে চর্চা করি' : 'Put your discoveries into play'}</small>
              </div>
              <span className="small-action">
                <Play size={16} fill="currentColor" />
              </span>
            </button>
            <button onClick={() => navigate('/drawing')}>
              <div className="adventure-icon green">
                <Palette size={23} />
              </div>
              <div>
                <strong>{bn ? 'আমার মনের ছবি' : 'A picture from your imagination'}</strong>
                <small>{bn ? 'ইচ্ছেমতো রং লাগাই' : 'Make something that is all yours'}</small>
              </div>
              <span className="small-action">
                <Play size={16} fill="currentColor" />
              </span>
            </button>
          </div>
        </section>
        <section className="learning-garden">
          <div className="garden-heading">
            <span>
              <Leaf size={20} />
              {bn ? 'তোমার শেখার বাগান' : 'Your learning garden'}
            </span>
            <Sparkles size={19} />
          </div>
          <div className="garden-illustration">
            <div className="plant-pot">✿</div>
            <div className="floating-star">✦</div>
          </div>
          <h3>
            {done === 0
              ? bn
                ? 'একটি ছোট্ট শুরু, অনেক সম্ভাবনা'
                : 'A little beginning, a world of possibility'
              : bn
                ? 'তোমার চেষ্টায় বড় হচ্ছে বাগান'
                : 'Your little efforts are helping it grow'}
          </h3>
          <p>
            {bn
              ? 'নতুন কিছু শিখলেই বাগানে একটু আনন্দ যোগ হয়।'
              : 'Each new discovery adds a little joy to your garden.'}
          </p>
          <div className="garden-progress">
            <span>
              {numberText(completedLessons, language)} / {numberText(list.length, language)}{' '}
              {bn ? 'টি পাঠ' : 'lessons'}
            </span>
            <strong>
              <Star size={16} fill="currentColor" />
              {numberText(totalStars(profile), language)}
            </strong>
          </div>
          <div className="progress-track">
            <i style={{ width: `${(completedLessons / list.length) * 100}%` }} />
          </div>
          <button onClick={() => navigate('/achievements')}>
            {bn ? 'আমার অর্জন দেখি' : 'See my little achievements'}
          </button>
        </section>
      </div>
      <footer className="home-footer">
        <span>টুকি · Tuki</span>
        <span>{bn ? 'আনন্দে শিখুক প্রতিটি শিশু।' : 'A little joy in every child’s learning.'}</span>
        <button onClick={() => navigate('/about')}>{bn ? 'টুকি সম্পর্কে' : 'About Tuki'}</button>
      </footer>
    </>
  );
}
export default function App() {
  const app = useAppState();
  const { state, profile, addSeconds, complete: recordActivity } = app;
  const language = state.settings.language;
  const bn = language === 'bn';
  const [route, setRoute] = useState(getRoute);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [ageOpen, setAgeOpen] = useState(false);
  const [pendingParent, setPendingParent] = useState<string | null>(null);
  const [parentUntil, setParentUntil] = useState(0);
  const [query, setQuery] = useState('');
  const [updateRequested, setUpdateRequested] = useState(false);
  const routeHistory = useRef<ReturnType<typeof createRouteHistory> | null>(null);
  const [audioStatus, setAudioStatus] = useState<AudioStatus>({ text: '', kind: 'idle' });
  const [toast, setToast] = useState('');
  const [breakOpen, setBreakOpen] = useState(false);
  const [breakSeconds, setBreakSeconds] = useState(0);
  const [isResting, setIsResting] = useState(false);
  const [limitOverride, setLimitOverride] = useState('');
  const pwa = usePwa();
  const main = useRef<HTMLElement>(null);
  const lastActivity = useRef(Date.now());
  const activeSeconds = useRef(0);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const commitNavigation = useCallback((path: string) => {
    setRoute(path);
    stopAudio();
    setMobileMenu(false);
    setQuery('');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);
  const historyController = useCallback(() => {
    if (!routeHistory.current) {
      routeHistory.current = createRouteHistory(
        {
          read: () => ({
            path: getRoute(),
            state: history.state,
            length: history.length,
            position: (
              window as Window & {
                navigation?: { currentEntry?: { index: number } };
              }
            ).navigation?.currentEntry?.index,
          }),
          push: (path, state) => history.pushState(state, '', `#${encodeURI(path)}`),
          replace: (path, state) => history.replaceState(state, '', `#${encodeURI(path)}`),
          go: (delta) => history.go(delta),
        },
        requestNavigation,
        commitNavigation,
      );
    }
    return routeHistory.current;
  }, [commitNavigation]);
  const navigate = useCallback(
    (path: string) => {
      historyController().navigate(path);
    },
    [historyController],
  );
  const notify = useCallback((text: string) => {
    setToast(text);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 4200);
  }, []);
  useEffect(() => {
    const controller = historyController();
    window.addEventListener('popstate', controller.observe);
    window.addEventListener('hashchange', controller.observe);
    return () => {
      window.removeEventListener('popstate', controller.observe);
      window.removeEventListener('hashchange', controller.observe);
      controller.dispose();
      routeHistory.current = null;
    };
  }, [historyController]);
  useEffect(() => {
    document.documentElement.lang = language;
    document.title = bn ? 'টুকি · একটু খেলি, অনেক শিখি' : 'Tuki · A little play, a world of learning';
    configureAudio(state.settings);
  }, [language, bn, state.settings]);
  useEffect(() => subscribeAudio(setAudioStatus), []);
  useEffect(() => {
    main.current?.focus({ preventScroll: true });
  }, [route]);
  useEffect(() => {
    if (!parentUntil) return;
    const timeout = setTimeout(() => setParentUntil(0), Math.max(0, parentUntil - Date.now()));
    return () => clearTimeout(timeout);
  }, [parentUntil]);
  useEffect(() => {
    if (!mobileMenu) return;
    const previous = document.activeElement as HTMLElement | null;
    const sidebar = document.getElementById('main-sidebar');
    sidebar?.querySelector<HTMLElement>('button')?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMobileMenu(false);
      }
      if (event.key !== 'Tab' || document.querySelector('dialog[open]')) return;
      const buttons = [
        ...(sidebar?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') ?? []),
      ].filter((el) => el.getClientRects().length > 0);
      const first = buttons[0],
        last = buttons.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      if (previous?.isConnected && !previous.closest('[inert]')) previous.focus();
      document.querySelector<HTMLButtonElement>('.mobile-menu-button')?.focus();
    };
  }, [mobileMenu]);
  const protectedRoute = route === '/parent' || route === '/settings';
  const parentAllowed = Date.now() < parentUntil;
  useEffect(() => {
    if (protectedRoute && !parentAllowed) setPendingParent(route);
  }, [route, protectedRoute, parentAllowed]);
  const goParent = (path = '/parent') => {
    if (Date.now() < parentUntil) navigate(path);
    else setPendingParent(path);
  };
  const isLearningRoute = /^\/(lesson|story|writing|drawing|games|explore)(\/|$)/.test(route);
  const learningActive =
    isLearningRoute &&
    !breakOpen &&
    !isResting &&
    !ageOpen &&
    !pendingParent &&
    !mobileMenu &&
    !updateRequested;
  const requestUpdate = () => {
    if (isLearningRoute) setUpdateRequested(true);
    else pwa.applyUpdate();
  };
  const todaySeconds = profile.dailySeconds[localDay()] ?? 0;
  const overLimit = todaySeconds >= state.settings.dailyLimit * 60 && limitOverride !== localDay();
  useEffect(() => {
    setLimitOverride('');
    activeSeconds.current = 0;
  }, [profile.id]);
  useEffect(() => {
    const touch = () => {
      lastActivity.current = Date.now();
    };
    window.addEventListener('pointerdown', touch);
    window.addEventListener('keydown', touch);
    let previous = Date.now();
    const interval = setInterval(() => {
      const now = Date.now();
      const delta = Math.min(5, Math.max(0, Math.round((now - previous) / 1000)));
      previous = now;
      if (
        learningActive &&
        !overLimit &&
        document.visibilityState === 'visible' &&
        now - lastActivity.current < 90000
      ) {
        addSeconds(delta);
        activeSeconds.current += delta;
        if (activeSeconds.current >= state.settings.breakAfter * 60) {
          setBreakOpen(true);
          setBreakSeconds(30);
          stopAudio();
          activeSeconds.current = 0;
        }
      }
    }, 5000);
    return () => {
      clearInterval(interval);
      window.removeEventListener('pointerdown', touch);
      window.removeEventListener('keydown', touch);
    };
  }, [learningActive, overLimit, state.settings.breakAfter, addSeconds]);
  useEffect(() => {
    if (!breakOpen || breakSeconds <= 0) return;
    const timer = setInterval(() => setBreakSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(timer);
  }, [breakOpen, breakSeconds]);
  useEffect(() => {
    if (overLimit && learningActive) stopAudio();
  }, [overLimit, learningActive]);
  const complete = useCallback(
    (event: CompletionEvent) => {
      recordActivity(event);
      playSuccess();
      notify(
        language === 'bn'
          ? 'তোমার নতুন শেখাটি সংরক্ষিত হয়েছে!'
          : 'Your little discovery has been saved!',
      );
    },
    [recordActivity, language, notify],
  );
  const activityProps = {
    language,
    level: profile.level,
    onComplete: complete,
    speak: (text: string, lang: Language = language, options?: { slow?: boolean }) => {
      void speak(text, lang, options);
    },
  };
  const searchText = query.normalize('NFC').toLowerCase().trim();
  const results = searchText
    ? [
        ...lessons
          .filter(
            (l) =>
              `${l.title.bn} ${l.title.en} ${l.description.bn} ${l.description.en}`
                .toLowerCase()
                .includes(searchText) && l.level <= profile.level,
          )
          .map((lesson) => ({
            id: lesson.id,
            route: `/lesson/${lesson.id}`,
            icon: lesson.icon,
            title: lesson.title[language],
            subtitle: subjectLabels[lesson.subject][language],
          })),
        ...vocabularyItems
          .filter((item) =>
            `${item.name.bn} ${item.name.en}`.normalize('NFC').toLowerCase().includes(searchText),
          )
          .map((item) => ({
            id: item.id,
            route: `/explore/${item.categoryId}/${item.id}`,
            icon: item.emoji,
            title: `${item.name.bn} · ${item.name.en}`,
            subtitle: vocabularyCategories.find((category) => category.id === item.categoryId)!
              .title[language],
          })),
      ].slice(0, 8)
    : [];
  let content: React.ReactNode;
  if (route === '/home' || (protectedRoute && !parentAllowed))
    content = (
      <HomePage
        language={language}
        profile={profile}
        navigate={navigate}
        start={() => setAgeOpen(true)}
      />
    );
  else if (
    route.startsWith('/learn/') ||
    route.startsWith('/lesson/') ||
    route === '/stories' ||
    route.startsWith('/story/')
  )
    content = (
      <LearningPage
        key={`${route}-${profile.id}`}
        {...activityProps}
        route={route}
        profile={profile}
        navigate={navigate}
      />
    );
  else if (route === '/explore' || route.startsWith('/explore/'))
    content = (
      <VocabularyExplorer
        key={`${route}-${profile.id}`}
        {...activityProps}
        initialCategory={route.split('/')[2]}
        initialItemId={route.split('/')[3]}
      />
    );
  else if (route === '/writing') content = <WritingStudio key={profile.id} {...activityProps} />;
  else if (route === '/drawing') content = <DrawingStudio key={profile.id} {...activityProps} />;
  else if (route === '/games' || route.startsWith('/games/'))
    content = (
      <GamesPage
        key={profile.id}
        {...activityProps}
        initialGame={route.split('/')[2]}
        initialPracticeLanguage={route.split('/')[3]}
      />
    );
  else if (route === '/parent') content = <ParentPage {...app} navigate={navigate} />;
  else if (route === '/settings')
    content = (
      <SettingsPage
        state={state}
        setSettings={app.settings}
        pwa={{ ...pwa, applyUpdate: requestUpdate }}
        navigate={navigate}
      />
    );
  else if (route === '/achievements')
    content = <AchievementsPage profile={profile} language={language} />;
  else content = <InfoPage page={route.slice(1)} language={language} navigate={navigate} />;
  return (
    <div className="app-shell">
      <a
        className="skip-link"
        href="#main-content"
        onClick={(e) => {
          e.preventDefault();
          main.current?.focus();
        }}
      >
        {bn ? 'মূল অংশে যাই' : 'Skip to content'}
      </a>
      {mobileMenu && (
        <button
          className="sidebar-backdrop"
          aria-label={bn ? 'মেনু বন্ধ' : 'Close menu'}
          onClick={() => setMobileMenu(false)}
        />
      )}
      <aside id="main-sidebar" className={`sidebar ${mobileMenu ? 'sidebar-open' : ''}`}>
        <button
          className="icon-button mobile-sidebar-close"
          aria-label={bn ? 'মেনু বন্ধ করি' : 'Close menu'}
          onClick={() => setMobileMenu(false)}
        >
          <X />
        </button>
        <button className="brand" onClick={() => navigate('/home')} aria-label="টুকি · Tuki — Home">
          <img src={`${import.meta.env.BASE_URL}brand/icon.svg`} alt="" />
          <span>
            টুকি<span>PLAY · DISCOVER · LEARN</span>
          </span>
        </button>
        <div className="sidebar-section-label">{bn ? 'চলো, ঘুরে দেখি' : 'LET’S EXPLORE'}</div>
        <nav className="main-nav" aria-label={bn ? 'মূল মেনু' : 'Main navigation'}>
          {navItems.map((item) => {
            const active =
              item.path === '/learn/bangla'
                ? route.startsWith('/learn/') || route.startsWith('/lesson/')
                : route === item.path ||
                  (item.path === '/stories' && route.startsWith('/story/')) ||
                  (item.path === '/explore' && route.startsWith('/explore/'));
            return (
              <button
                key={item.path}
                className={active ? 'nav-active' : ''}
                onClick={() => navigate(item.path)}
                aria-current={active ? 'page' : undefined}
              >
                <item.icon size={20} strokeWidth={active ? 2.3 : 1.8} />
                <span>{item[language]}</span>
                {item.path === '/games' && (
                  <span className="nav-mini-badge">{bn ? 'মজা' : 'FUN'}</span>
                )}
              </button>
            );
          })}
        </nav>
        <div className="sidebar-note">
          <span className="note-star">✦</span>
          <p>
            {bn ? 'ছোট্ট ছোট্ট চেষ্টা, বড় বড় আবিষ্কার।' : 'Little tries lead to wonderful discoveries.'}
          </p>
          <span className="note-heart">♡</span>
        </div>
        <div className="sidebar-bottom">
          <button onClick={() => goParent('/parent')}>
            <ShieldCheck size={19} />
            {bn ? 'অভিভাবকের জন্য' : 'For grown-ups'}
          </button>
          <button onClick={() => goParent('/settings')}>
            <Settings size={19} />
            {bn ? 'সেটিংস' : 'Settings'}
          </button>
          <div className="sidebar-offline">
            <span className={pwa.online ? 'connection-mark' : 'connection-mark disconnected'} />
            {pwa.online
              ? bn
                ? 'শেখার জন্য প্রস্তুত'
                : 'Ready to discover'
              : bn
                ? 'অফলাইনে আছ'
                : 'You are offline'}
          </div>
        </div>
      </aside>
      <div className="app-main" inert={mobileMenu || undefined}>
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button mobile-menu-button"
              onClick={() => setMobileMenu(!mobileMenu)}
              aria-expanded={mobileMenu}
              aria-controls="main-sidebar"
              aria-label={bn ? 'মেনু খুলুন' : 'Open menu'}
            >
              <Menu />
            </button>
            <span className="topbar-label">
              {bn ? 'আমার শেখার জগৎ' : 'My little learning world'}
            </span>
            <div className="search-wrap">
              <Search size={18} />
              <input
                aria-label={bn ? 'পাঠ ও শব্দ খুঁজে দেখি' : 'Search lessons and words'}
                placeholder={bn ? 'কী শিখতে চাও?' : 'Find a little adventure…'}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-controls={query ? 'tuki-search-results' : undefined}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setQuery('');
                  if (e.key === 'Enter' && results[0]) navigate(results[0].route);
                  if (e.key === 'ArrowDown' && results.length) {
                    e.preventDefault();
                    document.querySelector<HTMLButtonElement>('.search-results button')?.focus();
                  }
                }}
              />
              {query && (
                <button onClick={() => setQuery('')} aria-label={bn ? 'খোঁজ মুছুন' : 'Clear search'}>
                  <X size={16} />
                </button>
              )}
              {query && (
                <div
                  id="tuki-search-results"
                  className="search-results"
                  role="region"
                  aria-label={bn ? 'খোঁজের ফল' : 'Search results'}
                >
                  {results.length ? (
                    results.map((l) => (
                      <button key={l.id} onClick={() => navigate(l.route)}>
                        <span>{l.icon}</span>
                        <span>
                          {l.title}
                          <small>{l.subtitle}</small>
                        </span>
                      </button>
                    ))
                  ) : (
                    <p>
                      {bn
                        ? 'পাঠ বা শব্দটি পাওয়া যায়নি। অন্যভাবে খুঁজে দেখো।'
                        : 'No lesson or word found. Try another word.'}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
          <div className="topbar-actions">
            <button
              className="language-button"
              onClick={() => app.settings({ language: bn ? 'en' : 'bn' })}
              aria-label={bn ? 'Switch to English' : 'বাংলায় ব্যবহার করুন'}
            >
              <Globe2 size={17} />
              {bn ? 'বাংলা' : 'EN'}
            </button>
            <button
              className="icon-button"
              aria-label={
                state.settings.voice
                  ? bn
                    ? 'কথা বন্ধ করি'
                    : 'Turn voice off'
                  : bn
                    ? 'কথা চালু করি'
                    : 'Turn voice on'
              }
              aria-pressed={state.settings.voice}
              onClick={() => app.settings({ voice: !state.settings.voice })}
            >
              {state.settings.voice ? <Volume2 size={20} /> : <VolumeX size={20} />}
            </button>
            <button
              className="icon-button fullscreen-button"
              onClick={() => {
                if (document.fullscreenElement) void document.exitFullscreen();
                else if (document.documentElement.requestFullscreen)
                  void document.documentElement
                    .requestFullscreen()
                    .catch(() =>
                      notify(
                        bn
                          ? 'এই ব্রাউজারে ফুলস্ক্রিন পাওয়া যাচ্ছে না।'
                          : 'Fullscreen is unavailable in this browser.',
                      ),
                    );
                else
                  notify(
                    bn
                      ? 'এই ব্রাউজারে ফুলস্ক্রিন পাওয়া যাচ্ছে না।'
                      : 'Fullscreen is unavailable in this browser.',
                  );
              }}
              aria-label={bn ? 'পুরো স্ক্রিনে দেখি' : 'Toggle fullscreen'}
            >
              <Maximize size={18} />
            </button>
            <span className="topbar-divider" />
            <button
              className="profile-avatar"
              onClick={() => goParent('/parent')}
              aria-label={bn ? 'প্রোফাইল ও অভিভাবকের ড্যাশবোর্ড' : 'Profile and parent dashboard'}
            >
              {
                ({ rabbit: '🐰', fox: '🦊', bear: '🐻', cat: '🐱' } as Record<string, string>)[
                  profile.avatar
                ]
              }
            </button>
          </div>
        </header>
        {!pwa.online && (
          <div className="connection-banner">
            <WifiOff size={16} />
            {bn
              ? 'তুমি অফলাইনে আছ। সংরক্ষিত পাঠ ও অনুশীলন ব্যবহার করো।'
              : 'You are offline. Enjoy your saved lessons and activities.'}
          </div>
        )}
        {app.storageError && (
          <div className="storage-banner" role="alert">
            {bn
              ? 'এই ব্রাউজারে অগ্রগতি সংরক্ষণ হচ্ছে না। অভিভাবকের ড্যাশবোর্ড থেকে ব্যাকআপ নিন।'
              : 'Progress could not be saved in this browser. Export a backup from the parent dashboard.'}
          </div>
        )}
        {pwa.update && (
          <div className="connection-banner">
            {bn ? 'টুকির নতুন সংস্করণ এসেছে।' : 'A new Tuki update is ready.'}
            <button onClick={requestUpdate}>{bn ? 'এখন আপডেট' : 'Update now'}</button>
          </div>
        )}
        <main id="main-content" ref={main} tabIndex={-1} className="main-content">
          <Suspense
            fallback={
              <div className="loading-state">
                <Mascot />
                <p>{bn ? 'টুকি প্রস্তুত হচ্ছে…' : 'Tuki is getting ready…'}</p>
              </div>
            }
          >
            {content}
          </Suspense>
        </main>
      </div>
      {toast && (
        <div className="toast" role="status">
          <Check size={19} />
          {toast}
        </div>
      )}
      {audioStatus.kind === 'unavailable' && (
        <div className="audio-notice" role="status">
          <VolumeX size={18} />
          <span>{audioStatus.text}</span>
          <button
            aria-label={bn ? 'বন্ধ করি' : 'Dismiss'}
            onClick={() => setAudioStatus({ text: '', kind: 'idle' })}
          >
            <X size={16} />
          </button>
        </div>
      )}
      {updateRequested && (
        <Modal
          title={bn ? 'নতুন সংস্করণ খুলব?' : 'Open the new version?'}
          onClose={() => setUpdateRequested(false)}
        >
          <p>
            {bn
              ? 'আপডেট করলে এই পাতা নতুন করে খুলবে। চলতি আঁকা বা অনুশীলন আগে শেষ বা সংরক্ষণ করে নাও।'
              : 'Updating reloads this page. Finish or save your current drawing or activity first.'}
          </p>
          <div className="button-row">
            <button className="secondary-button" onClick={() => setUpdateRequested(false)}>
              {bn ? 'এখন কাজে ফিরি' : 'Return to my activity'}
            </button>
            <button
              className="primary-button"
              onClick={() => {
                setUpdateRequested(false);
                pwa.applyUpdate();
              }}
            >
              {bn ? 'প্রস্তুত, আপডেট করি' : 'Ready, update now'}
            </button>
          </div>
        </Modal>
      )}
      {ageOpen && (
        <Modal
          title={bn ? 'তোমার অভিযান শুরু হোক' : 'Your adventure starts here'}
          onClose={() => setAgeOpen(false)}
        >
          <p>
            {bn
              ? 'বয়স অনুযায়ী একটি স্তর বেছে নাও। পরে বদলানো যাবে।'
              : 'Choose a starting level. You can change it later.'}
          </p>
          <div className="age-options">
            {([1, 2, 3] as Level[]).map((level, i) => (
              <button
                key={level}
                className={`age-option ${profile.level === level ? 'selected' : ''}`}
                onClick={() => {
                  app.setLevel(level);
                  app.setState((s) => ({ ...s, onboarding: true }));
                  setAgeOpen(false);
                  const next =
                    lessons.find((l) => l.level === level && !profile.completed[l.id]) ??
                    lessons.find((l) => l.level === level)!;
                  navigate(`/lesson/${next.id}`);
                }}
              >
                <span className="age-art">{['🌱', '🌻', '🌳'][i]}</span>
                <strong>{ageLabels[level][bn ? 0 : 1]}</strong>
                <span>
                  {
                    (bn
                      ? ['নতুন বন্ধু', 'কৌতূহলী বন্ধু', 'চৌকস বন্ধু']
                      : ['Little explorers', 'Curious learners', 'Growing thinkers'])[i]
                  }
                </span>
                <small>
                  {
                    (bn
                      ? ['বর্ণ, সংখ্যা, রং চিনি', 'শব্দ, লেখা, যোগ শিখি', 'পড়ি, ভাবি, সমাধান করি']
                      : [
                          'Meet letters, numbers & colors',
                          'Explore words, writing & sums',
                          'Read, think & solve',
                        ])[i]
                  }
                </small>
              </button>
            ))}
          </div>
          <p className="caption">
            {bn
              ? 'অভিভাবক শিশুর সক্ষমতা অনুযায়ী অন্য স্তরও বেছে নিতে পারেন।'
              : 'Grown-ups can choose a different level to suit their child.'}
          </p>
        </Modal>
      )}
      {pendingParent && (
        <ParentGate
          language={language}
          onClose={() => {
            if (protectedRoute && !parentAllowed) navigate('/home');
            setPendingParent(null);
          }}
          onOpen={() => {
            setParentUntil(Date.now() + 15 * 60 * 1000);
            if (pendingParent === 'extend-session') {
              setLimitOverride(localDay());
              setIsResting(false);
            } else navigate(pendingParent);
            setPendingParent(null);
          }}
        />
      )}
      {isLearningRoute && (isResting || overLimit) && !pendingParent && !breakOpen && (
        <Modal
          dismissible={!overLimit}
          title={
            bn
              ? overLimit
                ? 'আজ অনেক সুন্দর শিখেছ!'
                : 'এবার একটু বিরতি'
              : overLimit
                ? 'You explored so much today!'
                : 'Time for a little break'
          }
          onClose={() => {
            if (!overLimit) {
              setIsResting(false);
              lastActivity.current = Date.now();
            } else setIsResting(true);
          }}
        >
          <div className="break-content">
            <Mascot />
            <p>
              {bn
                ? 'পানি খাই, হাত-পা নড়াই, দূরে তাকাই। তোমার চলতি কাজ এখানেই রাখা আছে।'
                : 'Have a sip of water, stretch and look into the distance. Your current activity is still here.'}
            </p>
            {!overLimit && (
              <button
                className="primary-button"
                onClick={() => {
                  setIsResting(false);
                  lastActivity.current = Date.now();
                }}
              >
                {bn ? 'বিশ্রাম হয়েছে, আবার শুরু করি' : 'I’ve rested — continue'}
              </button>
            )}
            {overLimit && (
              <>
                <p>
                  {bn
                    ? 'আজকের নির্ধারিত শেখার সময় শেষ। এবার স্ক্রিনের বাইরে খেলি।'
                    : 'Your planned learning time is complete. It is time for some play away from the screen.'}
                </p>
                <button className="text-button" onClick={() => setPendingParent('extend-session')}>
                  {bn ? 'অভিভাবক: আজকের জন্য আরও সময় দিন' : 'Grown-up: allow more time today'}
                </button>
              </>
            )}
            <button
              className="text-button"
              onClick={() => {
                setIsResting(false);
                navigate('/home');
              }}
            >
              {bn ? 'হোমে ফিরি (চলতি কাজ বন্ধ হবে)' : 'Go home (leave this activity)'}
            </button>
          </div>
        </Modal>
      )}
      {breakOpen && (
        <Modal
          title={bn ? 'একটু নড়েচড়ে আসি?' : 'Shall we take a little break?'}
          onClose={() => {
            setBreakOpen(false);
            setIsResting(true);
          }}
        >
          <div className="break-content">
            <Mascot />
            <p>
              {bn
                ? 'অনেকক্ষণ মন দিয়ে শিখেছ। এখন পানি খাই, হাত-পা নড়াই, দূরে তাকাই।'
                : 'You have been learning thoughtfully. Take a sip of water, stretch and look far away.'}
            </p>
            <button
              className="primary-button"
              onClick={() => {
                setBreakOpen(false);
                setIsResting(true);
              }}
            >
              {bn ? 'বিরতি নিই' : 'Take a break'}
            </button>
            <button
              className="text-button"
              disabled={breakSeconds > 0}
              onClick={() => {
                setBreakOpen(false);
                lastActivity.current = Date.now();
              }}
            >
              {breakSeconds > 0
                ? `${numberText(breakSeconds, language)} ${bn ? 'সেকেন্ড একটু বিশ্রাম' : 'seconds to rest'}`
                : bn
                  ? 'বিশ্রাম হয়েছে, আবার শুরু করি'
                  : 'I’ve rested — continue'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

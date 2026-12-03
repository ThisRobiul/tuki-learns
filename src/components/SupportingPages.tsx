import { useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  Download,
  Headphones,
  Leaf,
  Palette,
  ShieldCheck,
  Sparkles,
  Star,
  Volume2,
  WifiOff,
} from 'lucide-react';
import type { AppState, Profile } from '../core/progress';
import { downloadFile, localDay, numberText, totalStars } from '../core/progress';
import type { Language } from '../types';
import { Mascot } from './Artwork';
import type { usePwa } from '../core/pwa';
import { speak } from '../core/audio';
type Pwa = ReturnType<typeof usePwa>;
export function SettingsPage({
  state,
  setSettings,
  pwa,
  navigate,
}: {
  state: AppState;
  setSettings: (c: Partial<AppState['settings']>) => void;
  pwa: Pwa;
  navigate: (p: string) => void;
}) {
  const l = state.settings.language;
  const bn = l === 'bn';
  const [installHelp, setInstallHelp] = useState(false);
  return (
    <section>
      <div className="page-intro">
        <span className="eyebrow">{bn ? 'যেমন ভালো লাগে' : 'MAKE YOURSELF AT HOME'}</span>
        <h1>{bn ? 'টুকির সেটিংস' : 'Your Tuki settings'}</h1>
        <p>
          {bn
            ? 'শব্দ, ভাষা ও অফলাইন ব্যবহারের ব্যবস্থা।'
            : 'Sound, language and learning without internet.'}
        </p>
      </div>
      <div className="settings-grid">
        <div className="panel">
          <h2>
            <Headphones size={22} />
            {bn ? 'ভাষা ও শব্দ' : 'Language & sound'}
          </h2>
          <div className="setting-row">
            <label htmlFor="language-choice">{bn ? 'অ্যাপের ভাষা' : 'App language'}</label>
            <select
              id="language-choice"
              value={l}
              onChange={(e) => setSettings({ language: e.target.value as Language })}
            >
              <option value="bn">বাংলা</option>
              <option value="en">English</option>
            </select>
          </div>
          <div className="setting-row">
            <label htmlFor="voice-source">{bn ? 'শোনার কণ্ঠ' : 'Reading voice'}</label>
            <select
              id="voice-source"
              value={state.settings.voiceSource}
              onChange={(e) =>
                setSettings({ voiceSource: e.target.value === 'device' ? 'device' : 'recorded' })
              }
            >
              <option value="recorded">{bn ? 'টুকির সংরক্ষিত কণ্ঠ' : 'Tuki recorded voice'}</option>
              <option value="device">{bn ? 'ডিভাইসের কণ্ঠ' : 'Device voice'}</option>
            </select>
          </div>
          {(
            [
              { key: 'voice', bn: 'কথা ও উচ্চারণ', en: 'Voice & pronunciation' },
              {
                key: 'sounds',
                bn: 'পশুপাখির ডাক ও আনন্দের শব্দ',
                en: 'Animal calls & celebration sounds',
              },
              {
                key: 'remoteVoice',
                bn: 'অনলাইন ডিভাইস ভয়েস ব্যবহার',
                en: 'Allow online device voices',
              },
            ] as const
          ).map((item) => (
            <div className="setting-row" key={item.key}>
              <label htmlFor={`toggle-${item.key}`}>{item[l]}</label>
              <input
                className="toggle"
                id={`toggle-${item.key}`}
                type="checkbox"
                checked={state.settings[item.key]}
                onChange={(e) => setSettings({ [item.key]: e.target.checked })}
              />
            </div>
          ))}
          <p className="caption">
            {bn
              ? 'অনলাইন ভয়েস চালু করলে পাঠের লেখা ডিভাইসের ভয়েস সেবায় যেতে পারে। এটি শুরুতে বন্ধ থাকে।'
              : 'Online voices may send lesson text to your device’s voice provider. This is off by default.'}
          </p>
          <label htmlFor="speech-speed">
            {bn ? 'বলবার গতি' : 'Speaking speed'} · {state.settings.speed.toFixed(2)}×
          </label>
          <input
            id="speech-speed"
            type="range"
            min="0.6"
            max="1.2"
            step="0.05"
            value={state.settings.speed}
            onChange={(e) => setSettings({ speed: Number(e.target.value) })}
          />
          <button
            className="secondary-button"
            onClick={() =>
              speak(
                bn ? 'হ্যালো বন্ধু! চলো, একসঙ্গে শিখি।' : 'Hello, little friend! Let’s learn together.',
                l,
              )
            }
          >
            <Volume2 size={18} />
            {bn ? 'ভয়েস শুনে দেখুন' : 'Try the voice'}
          </button>
          <p className="caption">
            {bn
              ? 'টুকির সংরক্ষিত অডিও আগে বাজে, তাই ডিভাইস বদলালেও একই রেকর্ডিং শোনা যায়। চাইলে ডিভাইসের কণ্ঠ বেছে নিতে পারেন। কোনো উচ্চারণে ভুল শুনলে অভিভাবকের সহায়তায় জানাবেন। সব অডিওর স্বাধীন শিক্ষক-যাচাই এখনও বাকি।'
              : 'Tuki plays its recordings first, so the reading voice stays consistent across devices. You can choose a device voice instead. Please report a pronunciation mistake with a grown-up’s help. Independent teacher review of all audio is still pending.'}
          </p>
        </div>
        <div className="panel">
          <h2>
            <WifiOff size={22} />
            {bn ? 'ইন্টারনেট ছাড়াও শিখি' : 'Learning, even offline'}
          </h2>
          <div className="offline-status">
            <ShieldCheck />
            <div>
              <strong>
                {pwa.ready
                  ? bn
                    ? 'পাঠ ও অনুশীলন সংরক্ষিত'
                    : 'Lessons & activities saved'
                  : pwa.preparationError
                    ? bn
                      ? 'অফলাইন প্রস্তুতি সম্পন্ন হয়নি'
                      : 'Offline setup did not finish'
                    : bn
                      ? 'অফলাইন প্রস্তুতি যাচাই হচ্ছে'
                      : 'Checking offline preparation'}
              </strong>
              <p>
                {bn
                  ? 'একবার সম্পূর্ণ খোলার পর লেখা, আঁকা, পাঠ ও গেম ব্যবহার করা যাবে।'
                  : 'After the app is fully loaded once, lessons, writing, drawing and games can work offline.'}
              </p>
            </div>
          </div>
          <button
            className="primary-button"
            disabled={!pwa.ready || !pwa.online || !!pwa.audioProgress?.running}
            onClick={() => void pwa.cacheAudio()}
          >
            <Download size={18} />
            {pwa.audioProgress?.running
              ? bn
                ? 'অডিও সংরক্ষণ হচ্ছে…'
                : 'Saving audio…'
              : bn
                ? 'সব অডিও অফলাইনে রাখুন'
                : 'Save all audio offline'}
          </button>
          {pwa.audioProgress && (
            <div role="status" className="offline-progress">
              <progress max={pwa.audioProgress.total || 1} value={pwa.audioProgress.done} />
              <p>
                {numberText(pwa.audioProgress.done, l)} / {numberText(pwa.audioProgress.total, l)}{' '}
                {bn ? 'অডিও সংরক্ষিত' : 'audio files saved'}
                {pwa.audioProgress.failed > 0 &&
                  ` · ${numberText(pwa.audioProgress.failed, l)} ${bn ? 'টি হয়নি—আবার চেষ্টা করুন' : 'failed — please try again'}`}
              </p>
            </div>
          )}
          <p className="caption">
            {bn
              ? 'সব অডিও রাখতে প্রথমবার ইন্টারনেট ও ডিভাইসে জায়গা প্রয়োজন। শুধু শোনা অডিওও স্বয়ংক্রিয়ভাবে সংরক্ষিত হয়।'
              : 'Saving all audio needs internet and device space once. Audio you listen to is also cached automatically.'}
          </p>
          {pwa.update && (
            <button className="secondary-button" onClick={pwa.applyUpdate}>
              {bn ? 'নতুন সংস্করণ ব্যবহার করুন' : 'Use the new version'}
            </button>
          )}
          <button
            className="secondary-button"
            onClick={() => {
              if (pwa.canInstall) void pwa.installApp();
              else setInstallHelp((v) => !v);
            }}
          >
            <Download size={18} />
            {bn ? 'অ্যাপের মতো রাখুন' : 'Install Tuki'}
          </button>
          {installHelp && (
            <p className="help-note">
              {bn
                ? 'Android Chrome: মেনু থেকে “Install app” বা “Add to Home screen”। iPhone Safari: Share → Add to Home Screen। অপশন না থাকলে ব্রাউজারেই ব্যবহার করুন।'
                : 'Android Chrome: menu → Install app / Add to Home screen. iPhone Safari: Share → Add to Home Screen. You can keep using Tuki in the browser if installation is unavailable.'}
            </p>
          )}
        </div>
      </div>
      <div className="panel">
        <h2>{bn ? 'আরও জানতে' : 'A little more about Tuki'}</h2>
        <div className="button-row">
          {[
            ['about', bn ? 'টুকি সম্পর্কে' : 'About Tuki'],
            ['privacy', bn ? 'গোপনীয়তা' : 'Privacy'],
            ['terms', bn ? 'ব্যবহারের শর্ত' : 'Terms of use'],
            ['help', bn ? 'সাহায্য' : 'Help & support'],
          ].map(([path, label]) => (
            <button key={path} className="secondary-button" onClick={() => navigate(`/${path}`)}>
              {label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
async function certificate(profile: Profile, language: Language) {
  await Promise.all([
    document.fonts.load('400 48px Tuki', 'বাংলা Tuki'),
    document.fonts.load('700 76px Tuki', 'বাংলা Tuki'),
  ]);
  await document.fonts.ready;
  const c = document.createElement('canvas');
  c.width = 1600;
  c.height = 1100;
  const ctx = c.getContext('2d');
  if (!ctx) return;
  const bn = language === 'bn';
  ctx.fillStyle = '#fcf9f1';
  ctx.fillRect(0, 0, 1600, 1100);
  ctx.strokeStyle = '#d9b65f';
  ctx.lineWidth = 10;
  ctx.strokeRect(35, 35, 1530, 1030);
  ctx.strokeStyle = '#e7d9b9';
  ctx.lineWidth = 2;
  ctx.strokeRect(56, 56, 1488, 988);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#2c4960';
  ctx.font = 'bold 48px Tuki, sans-serif';
  ctx.fillText('টুকি · Tuki', 800, 190);
  ctx.font = 'bold 78px Tuki, sans-serif';
  ctx.fillText(bn ? 'শেখার ছোট্ট অভিযাত্রী' : 'A little learning explorer', 800, 345);
  ctx.font = '40px Tuki, sans-serif';
  ctx.fillStyle = '#6f7c87';
  ctx.fillText(
    bn ? 'কৌতূহল, চেষ্টা আর শেখার আনন্দের জন্য' : 'For curiosity, effort and the joy of learning',
    800,
    455,
  );
  ctx.font = 'bold 76px Tuki, sans-serif';
  ctx.fillStyle = '#df815d';
  const nickname = profile.nickname === 'ছোট্ট বন্ধু' && !bn ? 'Little friend' : profile.nickname;
  let nameSize = 76;
  while (ctx.measureText(nickname).width > 1340 && nameSize > 36) {
    nameSize -= 2;
    ctx.font = `bold ${nameSize}px Tuki, sans-serif`;
  }
  ctx.fillText(nickname, 800, 605, 1340);
  ctx.font = '34px Tuki, sans-serif';
  ctx.fillStyle = '#2c4960';
  ctx.fillText(
    bn
      ? `${numberText(Object.keys(profile.completed).length, language)}টি কার্যক্রমে অংশ নিয়েছে`
      : `Explored ${Object.keys(profile.completed).length} learning activities`,
    800,
    735,
  );
  ctx.font = '28px Tuki, sans-serif';
  ctx.fillStyle = '#6f7c87';
  ctx.fillText(
    `${localDay()} · ${bn ? 'এটি উৎসাহপত্র, শিক্ষাগত সনদ নয়।' : 'A celebration of effort, not an academic credential.'}`,
    800,
    930,
  );
  c.toBlob((blob) => {
    if (blob) downloadFile(blob, `tuki-learning-certificate-${localDay()}.png`);
  }, 'image/png');
}
export function AchievementsPage({ profile, language }: { profile: Profile; language: Language }) {
  const bn = language === 'bn';
  const n = Object.keys(profile.completed).length;
  const [downloadError, setDownloadError] = useState(false);
  const badges = [
    {
      id: 'first',
      title: bn ? 'প্রথম পা' : 'First little step',
      desc: bn ? 'একটি কাজ শেষ করেছি' : 'Finish your first activity',
      icon: Star,
      earned: n >= 1,
    },
    {
      id: 'curious',
      title: bn ? 'কৌতূহলী মন' : 'Curious mind',
      desc: bn ? 'তিনটি বিষয় ঘুরেছি' : 'Explore three subjects',
      icon: Sparkles,
      earned: new Set(Object.values(profile.completed).map((x) => x.subject)).size >= 3,
    },
    {
      id: 'reader',
      title: bn ? 'গল্পের বন্ধু' : 'Story friend',
      desc: bn ? 'একটি গল্প পড়েছি' : 'Finish a story',
      icon: BookOpen,
      earned: Object.values(profile.completed).some((x) => x.subject === 'stories'),
    },
    {
      id: 'artist',
      title: bn ? 'রঙের জাদুকর' : 'Color explorer',
      desc: bn ? 'নিজের ছবি এঁকেছি' : 'Create your own artwork',
      icon: Palette,
      earned: Object.values(profile.completed).some((x) => x.subject === 'drawing'),
    },
    {
      id: 'explorer',
      title: bn ? 'ছোট্ট অভিযাত্রী' : 'Little explorer',
      desc: bn ? 'পাঁচটি কাজ শেষ করেছি' : 'Finish five activities',
      icon: Award,
      earned: n >= 5,
    },
    {
      id: 'growing',
      title: bn ? 'শেখার চারা' : 'Growing every day',
      desc: bn ? 'দশটি কাজ শেষ করেছি' : 'Finish ten activities',
      icon: Leaf,
      earned: n >= 10,
    },
  ];
  return (
    <section>
      <div className="topic-hero tint-achievements">
        <div>
          <span className="eyebrow">
            {bn ? 'তোমার প্রতিটি চেষ্টাই সুন্দর' : 'EVERY LITTLE TRY MATTERS'}
          </span>
          <h1>{bn ? 'তোমার আনন্দের ঝুলি' : 'Your little collection of joy'}</h1>
          <p>
            {bn
              ? 'কারও সঙ্গে দৌড় নয়। নিজের নতুন শেখাটুকু উদ্‌যাপন করি।'
              : 'Celebrate the things you discover, at your own pace.'}
          </p>
          <span className="star-total">
            <Star size={23} fill="currentColor" />
            {numberText(totalStars(profile), language)} {bn ? 'শেখার স্টার' : 'learning stars'}
          </span>
        </div>
        <Mascot />
      </div>
      <div className="badge-grid">
        {badges.map((b) => (
          <div className={`badge-card ${b.earned ? 'earned' : ''}`} key={b.id}>
            <div className="badge-symbol">
              <b.icon size={38} />
            </div>
            <h3>{b.title}</h3>
            <p>{b.desc}</p>
            <span>
              {b.earned ? (
                <>
                  <Check size={15} />
                  {bn ? 'তুমি পেয়েছ!' : 'You earned it!'}
                </>
              ) : bn ? (
                'যখন ইচ্ছে, ধীরে ধীরে'
              ) : (
                'All in your own time'
              )}
            </span>
          </div>
        ))}
      </div>
      <div className="certificate-card">
        <Award size={53} />
        <div>
          <h2>{bn ? 'তোমার শেখার উৎসাহপত্র' : 'A celebration of your learning'}</h2>
          <p>
            {bn
              ? 'পাঁচটি কাজ শেষ হলে তোমার উৎসাহপত্র ডাউনলোড করতে পারবে।'
              : 'After five activities, download your very own celebration certificate.'}
          </p>
        </div>
        <button
          className="primary-button"
          disabled={n < 5}
          onClick={() => void certificate(profile, language).catch(() => setDownloadError(true))}
        >
          <Download size={18} />
          {bn ? 'উৎসাহপত্র রাখি' : 'Save certificate'}
        </button>
        {downloadError && (
          <p role="alert">
            {bn
              ? 'ছবি তৈরি হয়নি। আবার চেষ্টা করো।'
              : 'Could not create the image. Please try again.'}
          </p>
        )}
      </div>
    </section>
  );
}
const information: Record<
  string,
  { title: [string, string]; sections: { heading: [string, string]; body: [string, string] }[] }
> = {
  about: {
    title: ['টুকির ছোট্ট গল্প', 'Hello, we’re Tuki'],
    sections: [
      {
        heading: ['একটু খেলি, অনেক শিখি', 'A little play. A world of learning.'],
        body: [
          'টুকি ৩–৯ বছরের শিশুদের জন্য বাংলা ও ইংরেজিতে তৈরি একটি বিনামূল্যের শেখার সঙ্গী। বর্ণ, সংখ্যা, গল্প, ছবি আঁকা আর ছোট ছোট খেলার মাধ্যমে নিজের গতিতে শেখার সুযোগ থাকে।',
          'Tuki is a free Bengali and English learning companion for children ages 3–9. Explore letters, numbers, stories, art and playful activities at your own pace.',
        ],
      },
      {
        heading: ['যত্ন নিয়ে তৈরি', 'Created with care'],
        body: [
          'প্রজেক্টের উদ্যোক্তা রবিউল ইসলাম, Shebayan technology। কোড GitHub-এ উন্মুক্ত। পাঠ ও অনুশীলনের পাশাপাশি পশুপাখি, শরীর, খাবার ও পরিচিত জিনিসের বাংলা–ইংরেজি শব্দ শেখা যায়। এটি কোনো বোর্ড অনুমোদিত পাঠ্যক্রম নয়।',
          'An open-source project by Robiul Islam of Shebayan technology. Alongside lessons and activities, explore Bengali and English words for animals, the body, food and everyday things. This is not an accredited curriculum.',
        ],
      },
      {
        heading: ['নিজস্ব শেখার পৃথিবী', 'An original learning world'],
        body: [
          'টুকির খরগোশ, ছবির জগৎ, গল্প ও ছড়া এই প্রজেক্টের জন্য তৈরি। আমাদের লক্ষ্য আনন্দ, কৌতূহল ও নিজের চেষ্টাকে গুরুত্ব দেওয়া।',
          'Tuki’s rabbit mascot, illustrations, stories and rhymes were created for this project. We celebrate joy, curiosity and the courage to try.',
        ],
      },
    ],
  },
  privacy: {
    title: ['গোপনীয়তা', 'Privacy, in plain words'],
    sections: [
      {
        heading: ['কী সংরক্ষিত হয়', 'What is saved'],
        body: [
          'ডাকনাম (ঐচ্ছিক), স্তর, প্রোফাইলের অবতার, শেখার ফল, সক্রিয় সময়, সেটিংস ও সংরক্ষিত আঁকা এই ব্রাউজারের স্থানীয় স্টোরেজে থাকে। এগুলো স্বয়ংক্রিয়ভাবে আমাদের সার্ভারে পাঠানো হয় না।',
          'Optional nicknames, levels, avatar choices, practice results, active time, settings and saved drawings are stored in this browser. The app does not automatically upload them to our servers.',
        ],
      },
      {
        heading: ['বিজ্ঞাপন ও যোগাযোগ', 'Ads & communication'],
        body: [
          'অ্যাপে বিজ্ঞাপন, তৃতীয় পক্ষের অ্যানালিটিক্স, চ্যাট, অবস্থান, ক্যামেরা বা মাইক্রোফোন ব্যবহার নেই। সব ফন্ট ও অ্যাসেট একই সাইট থেকে আসে। হোস্টিং সেবা সাধারণ অনুরোধের তথ্য যেমন IP ঠিকানা প্রক্রিয়া করতে পারে।',
          'The app has no advertising, third-party analytics, chat, location collection, camera access or microphone use. Fonts and assets are served from this site. The hosting provider may process ordinary request information such as IP addresses.',
        ],
      },
      {
        heading: ['অডিও', 'Audio choices'],
        body: [
          'শুরুতে একই সাইটের সংরক্ষিত অডিও ব্যবহার হয়। চাইলে ডিভাইসের কণ্ঠ বেছে নেওয়া যায়। অভিভাবক অনলাইন ডিভাইস ভয়েস চালু করলে পাঠের লেখা ভয়েস সেবাদাতার কাছে যেতে পারে। কোনো শিশুর কথা রেকর্ড করা হয় না।',
          'Audio starts with bundled recordings served from this site. A device voice is an optional choice. If a grown-up enables online device voices, lesson text may be processed by that voice provider. The app never records a child’s voice.',
        ],
      },
      {
        heading: ['মুছুন বা নিজের কাছে রাখুন', 'Delete or keep a copy'],
        body: [
          'অভিভাবকের ড্যাশবোর্ডে অগ্রগতি মুছতে, প্রোফাইল সরাতে বা ব্যাকআপ নিতে পারবেন। আঁকার স্টুডিওতে সংরক্ষিত ছবি আলাদা করে মুছতে পারবেন। ব্রাউজারের সাইট ডেটা মুছে সব স্থানীয় তথ্য সরাতে পারবেন। উন্মুক্ত প্রকাশের আগে হোস্টিং ও প্রযোজ্য শিশু গোপনীয়তার নীতি পর্যালোচনা প্রয়োজন; প্রত্যয়িত কমপ্লায়েন্স দাবি করা হচ্ছে না।',
          'Use the parent dashboard to reset progress, remove a profile or export a backup. Remove saved art in the drawing studio. Clearing site data in your browser removes all locally stored data. Hosting practices and applicable children’s privacy requirements need review before public launch; no compliance certification is claimed.',
        ],
      },
    ],
  },
  terms: {
    title: ['ব্যবহারের শর্ত', 'Terms of use'],
    sections: [
      {
        heading: ['শেখার সহায়ক', 'A learning companion'],
        body: [
          'টুকি বিনামূল্যে শিক্ষামূলক অনুশীলনের জন্য। শিশুদের বয়স ও সক্ষমতা অনুযায়ী অভিভাবককে ব্যবহার তত্ত্বাবধানের অনুরোধ করা হচ্ছে। নির্দিষ্ট শিক্ষাগত ফলের নিশ্চয়তা দেওয়া হচ্ছে না।',
          'Tuki provides free educational practice. Grown-ups should supervise use according to the child’s age and needs. No specific learning outcome is guaranteed.',
        ],
      },
      {
        heading: ['কাজের স্বীকৃতি ও লাইসেন্স', 'Credits & licensing'],
        body: [
          'অ্যাপ কোড MIT লাইসেন্সে এবং মৌলিক কনটেন্ট ও নিজস্ব ভেক্টর শিল্প CC BY 4.0 লাইসেন্সে প্রকাশের জন্য প্রস্তুত। Noto ফন্টের OFL লাইসেন্স আলাদা। ডিভাইসে দেখা ইমোজির মালিকানা সংশ্লিষ্ট ফন্ট নির্মাতার।',
          'App code is prepared under MIT, and original content and vector artwork under CC BY 4.0. Noto fonts retain their OFL license. Device-rendered emoji belong to their respective font providers.',
        ],
      },
      {
        heading: ['অগ্রগতির যত্ন', 'Looking after progress'],
        body: [
          'ডিভাইস বদলালে অগ্রগতি নিজে নিজে যাবে না। ব্যাকআপ নিয়ে নতুন ডিভাইসে ফিরিয়ে আনুন। প্রোফাইলের যাচাইটি শিশুদের অনিচ্ছাকৃত পরিবর্তন কমায়, এটি পরিচয় যাচাই বা নিরাপত্তা পাসওয়ার্ড নয়।',
          'Progress does not sync across devices. Export a backup and restore it on the new device. The parent gate helps discourage accidental changes; it is not identity verification or a secure password.',
        ],
      },
    ],
  },
  help: {
    title: ['একটু সাহায্য চাই?', 'A little help?'],
    sections: [
      {
        heading: ['শুরু করবেন যেভাবে', 'Getting started'],
        body: [
          'হোমে “শেখা শুরু করি” চাপুন, বয়সের স্তর বেছে নিন। বিষয় থেকে পাঠ খুলে কার্ড দেখুন, শব্দ শুনুন, তারপর নিজের চেষ্টায় প্রশ্নের উত্তর দিন।',
          'Choose “Let’s start learning” on the home screen and select a level. Open a lesson, explore its cards, listen, then try the questions.',
        ],
      },
      {
        heading: ['কথা শোনা যাচ্ছে না', 'When audio is quiet'],
        body: [
          'ডিভাইসের ভলিউম এবং টুকির কথা বলার সেটিং চালু আছে কি না দেখুন। শোনার বোতাম আবার চাপুন। অফলাইনের জন্য সেটিংসে সব অডিও সংরক্ষণ করুন। কিছু কৃত্রিম উচ্চারণে সীমাবদ্ধতা থাকতে পারে।',
          'Check device volume and Tuki’s voice setting, then tap listen again. Save the audio pack in Settings for offline listening. Synthetic pronunciation can have limitations.',
        ],
      },
      {
        heading: ['লিখতে বা আঁকতে সমস্যা', 'Writing or drawing'],
        body: [
          'বোর্ডের ভেতরে আঙুল বা মাউস চালান। ইংরেজি বড় হাতের অক্ষর ও সংখ্যায় সবুজ বিন্দু থেকে কমলা বিন্দু অনুসরণ করুন। বাংলা ও ছোট হাতের অনুশীলনে হালকা অক্ষরের ওপর লিখুন; সেখানে স্ট্রোকের সঠিকতা নম্বর দেওয়া হয় না।',
          'Move your finger or mouse inside the board. Uppercase English and digits have paths from green to orange points. Trace the pale glyph in Bangla and lowercase practice; these modes do not score stroke correctness.',
        ],
      },
      {
        heading: ['সমস্যা জানাতে', 'Reporting a problem'],
        body: [
          'প্রকাশিত GitHub রিপোজিটরির Issues ব্যবহার করুন। সমস্যার ধাপ, ব্রাউজার ও সংস্করণ লিখুন। শিশুর নাম, ছবি বা ব্যাকআপ ফাইল পাবলিকভাবে দেবেন না।',
          'Use Issues in the published GitHub repository. Include reproduction steps, browser and version. Please do not post children’s names, photos or backup files publicly.',
        ],
      },
    ],
  },
  offline: {
    title: ['ইন্টারনেট নেই? শেখা থামবে না', 'Offline can still be learning time'],
    sections: [
      {
        heading: ['যা সংরক্ষিত, তা সঙ্গে আছে', 'Your saved world stays with you'],
        body: [
          'পাঠ, গেম, লেখার বোর্ড ও আঁকার স্টুডিও আগে সম্পূর্ণ লোড হয়ে থাকলে অফলাইনে ব্যবহার করুন। সংরক্ষিত অডিওও শোনা যাবে।',
          'If the app has fully loaded before, enjoy lessons, games, writing and drawing offline. Saved audio will play too.',
        ],
      },
      {
        heading: ['প্রথমবার প্রস্তুতি', 'Prepare before going offline'],
        body: [
          'ইন্টারনেট থাকাকালীন অ্যাপ সম্পূর্ণ খুলুন। তারপর সেটিংস থেকে অডিও অফলাইনে রাখুন। ব্রাউজারের ডেটা মুছলে আবার সংরক্ষণ করতে হবে।',
          'Open the app fully while online, then save the audio pack in Settings. If browser data is cleared, download it again.',
        ],
      },
    ],
  },
};
export function InfoPage({
  page,
  language,
  navigate,
}: {
  page: string;
  language: Language;
  navigate: (p: string) => void;
}) {
  const data = Object.hasOwn(information, page) ? information[page] : undefined;
  const i = language === 'bn' ? 0 : 1;
  if (!data)
    return (
      <section className="empty-state">
        <Mascot />
        <span className="eyebrow">404</span>
        <h1>{i === 0 ? 'এই পথটা খুঁজে পাওয়া যায়নি' : 'This path is a little lost'}</h1>
        <p>{i === 0 ? 'চলো, টুকির ঘরে ফিরে যাই।' : 'Let’s find our way back to Tuki.'}</p>
        <button className="primary-button" onClick={() => navigate('/home')}>
          {i === 0 ? 'হোমে ফিরি' : 'Go home'}
        </button>
      </section>
    );
  return (
    <article className="info-page">
      <div className="page-intro">
        <span className="eyebrow">টুকি · TUKI</span>
        <h1>{data.title[i]}</h1>
      </div>
      {data.sections.map((s, k) => (
        <section key={k}>
          <h2>{s.heading[i]}</h2>
          <p>{s.body[i]}</p>
        </section>
      ))}
      <button className="secondary-button" onClick={() => navigate('/home')}>
        {i === 0 ? 'শেখার ঘরে ফিরি' : 'Back to learning'}
      </button>
    </article>
  );
}

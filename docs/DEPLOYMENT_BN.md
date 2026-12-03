# টুকি ০.৩.০ চালানো ও GitHub Pages-এ আপডেট

এই গাইড **Tuki 0.3.0** source-এর জন্য। বিদ্যমান repository হলো [ThisRobiul/tuki-learns](https://github.com/ThisRobiul/tuki-learns)। নতুন repository তৈরি করার দরকার নেই। সাধারণ app build/hosting-এর জন্য database, application server বা speech API key লাগে না।

এই নথি প্রকাশের পদ্ধতি বোঝায়; কোনো push বা live deployment সফল হয়েছে বলে নিজে থেকে প্রমাণ দেয় না। শেষ যাচাই করা commit, build, test ও live ফল [QA](QA.md)-তে দেখুন।

## ১. সোর্সের সঠিক অবস্থান

`package.json`, `package-lock.json`, `src/`, `public/`, `scripts/`, `docs/` ও `.github/` একই project root-এ থাকবে। ZIP-এর বাইরের wrapper folder-কে ভুল করে repository-র আরেকটি nested project বানাবেন না।

| অংশ                               | কাজ                                                                       |
| --------------------------------- | ------------------------------------------------------------------------- |
| `src/`                            | React/TypeScript, পাঠ, vocabulary ও interaction                           |
| `public/audio/`                   | Narration clips, manifest ও build receipt                                 |
| `public/sounds/`                  | সাতটি প্রকৃত CC0 animal call এবং source credits                             |
| `public/fonts/` ও `public/brand/` | Local font ও branding                                                     |
| `scripts/`                        | Offline build ও আলাদা voice-production tools                              |
| `docs/`                           | এই গাইড, QA, scope ও অন্যান্য নথি; **project root-এ**, `.github/docs/`-এ নয় |
| `.github/workflows/`              | CI ও GitHub Pages workflow                                                |
| `dist/`                           | Build-এ তৈরি প্রকাশযোগ্য website                                            |
| `node_modules/`                   | `npm ci`-এ তৈরি dependency; Git-এ প্রকাশ করবেন না                          |

## ২. Local setup ও যাচাই

Node.js 24 এবং npm ব্যবহার করুন। Project root-এ terminal খুলুন:

```bash
node --version
npm --version
npm ci
npm run dev
```

Vite-এর দেখানো ঠিকানা খুলুন। `file://` দিয়ে `index.html` খোলা যথেষ্ট নয়। প্রথম install-এ network দরকার; lockfile বদলালে আবার `npm ci` করুন।

প্রকাশের আগে:

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run preview
```

Production preview-এ `#/explore`, বাংলা/ইংরেজি word search, একটি category practice, body view, দুই ভাষায় নাম/তথ্য playback এবং একটি animal call দেখুন। পুরোনো পাঠ/quiz, গেম, writing, drawing save/PNG download ও parent dashboard-ও পরীক্ষা করুন। Voice mode বদলানো এবং ধীরে playback পরীক্ষা করুন।

Browser suite চালাতে প্রয়োজন হলে:

```bash
npx playwright install chromium
npm run test:e2e
```

কমান্ড থাকা মানেই পরীক্ষা চালানো বা সফল হওয়া নয়। নিজের ফল লিখুন; release প্রস্তুতির বাস্তব ফল [QA](QA.md)-তে থাকে।

## ৩. বিদ্যমান GitHub repository আপডেট — GitHub Desktop

1. GitHub Desktop-এ নিজের account-এ sign in করুন। আগে clone না করে থাকলে **File → Clone repository → URL** থেকে `https://github.com/ThisRobiul/tuki-learns.git` clone করুন। আগে থাকলে সেই local repository খুলুন।
2. **Fetch origin** করুন। অন্য কোনো নিজের অসমাপ্ত কাজ থাকলে আগে commit বা আলাদা backup করে রাখুন। `main`-এর বর্তমান পরিবর্তন pull করুন।
3. দেওয়া ০.৩.০ source-এর project-root contents clone folder-এ আনুন। বিদ্যমান `.git/` directory অক্ষত রাখুন; source folder-এর ভেতরে আরেকটি পুরো `tuki-learns/` folder বসাবেন না।
4. `public/audio/` এবং তার manifest যেন একই নতুন release থেকে আসে নিশ্চিত করুন। শুধু নতুন কিছু MP3 যোগ করে পুরোনো manifest/obsolete clips মিশিয়ে রাখবেন না। পুরোনো source Git history-তে রেখে release-এর সম্পূর্ণ audio directory ব্যবহার করুন। `public/sounds/`, `docs/` এবং `.github/workflows/`-ও থাকতে হবে।
5. **Changes**-এ diff দেখুন, বিশেষ করে নতুন vocabulary, narration assets ও root `docs/`। `node_modules`, temporary model downloads, local credentials বা build-tool virtual environment যোগ করবেন না।
6. Local checks ও production preview সফল হলে অর্থপূর্ণ commit করুন, যেমন `Release Tuki 0.3.0 vocabulary and neural voices`।
7. **Push origin** করুন। Pull request ব্যবহার করলে tested release branch review করে `main`-এ merge করুন; Pages-এর automatic deployment `main` push-এ চলে।

শুধু GitHub web upload-এ ZIP রেখে দিলে সেটি extract হয়ে অ্যাপ হবে না। GitHub sign-in/credential manager ব্যবহার করুন; token source বা README-তে রাখবেন না।

### Terminal ব্যবহার করলে

প্রথমবার local clone দরকার হলেই:

```bash
git clone https://github.com/ThisRobiul/tuki-learns.git
cd tuki-learns
```

বিদ্যমান clone-এ আগে status ও branch দেখুন। নিজের কাজ সংরক্ষণ করার পরে `main` আপডেট করুন:

```bash
git status
git branch --show-current
git switch main
git pull --ff-only
```

তারপর release source প্রয়োগ, diff review এবং উপরের test/build শেষ করে:

```bash
git diff --stat
git add -A
git diff --cached --stat
git commit -m "Release Tuki 0.3.0 vocabulary and neural voices"
git push origin main
```

`git pull --ff-only` conflict/divergence দেখালে নিজের local কাজ ও remote পরিবর্তন বুঝে মিলিয়ে নিন। Force-push দিয়ে ইতিহাস মুছে সমস্যাটি ঢাকবেন না। Source package-এর `.git/` দিয়ে নিজের clone-এর `.git/` প্রতিস্থাপন করবেন না।

## ৪. GitHub Pages চালু ও প্রকাশ যাচাই

1. Repository-র **Settings → Pages** খুলুন। **Build and deployment → Source** হিসেবে **GitHub Actions** নির্বাচন করুন।
2. **Actions → Deploy to GitHub Pages**-এ `main`-এর run দেখুন। প্রয়োজনে **Run workflow** থেকে `main` বেছে চালান।
3. Workflow dependency install, TypeScript, lint, tests ও build চালিয়ে `dist/` upload করে। Build এবং deploy—দুই job-ই সফল হতে হবে।
4. সফল deploy job-এর URL খুলুন। প্রত্যাশিত project address: [https://thisrobiul.github.io/tuki-learns/](https://thisrobiul.github.io/tuki-learns/)। **প্রত্যাশিত URL বর্তমান ০.৩.০ live হওয়ার প্রমাণ নয়।**
5. প্রকাশিত URL-এ reload, `#/explore`, একটি category/item link, দুই ভাষার অডিও ও parent settings যাচাই করুন। Deployment commit-টি tested source-এর সঙ্গে মেলে কি না দেখুন।

App-এর Vite base আপেক্ষিক (`./`) এবং route hash-ভিত্তিক। তাই `/tuki-learns/` project path-এর জন্য repository নাম hard-code করে base পাল্টানোর দরকার নেই। Workflow পরিবর্তন না করলে source repository-তে `dist/` commit করারও দরকার নেই।

নথি: [GitHub-এর custom workflow নির্দেশনা](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)।

## ৫. অন্য hosting বা custom domain

অন্য static hosting-এ build command `npm ci && npm run build` এবং publish directory `dist` দিন। প্রস্তুত website archive ব্যবহার করলে `index.html`, generated service worker, audio, sounds, fonts ও assets একসঙ্গে web root-এ রাখুন। Production-এ HTTPS ব্যবহার করুন।

GitHub Pages-এর custom domain চাইলে **Settings → Pages → Custom domain** এবং domain provider-এর DNS records GitHub-এর [বর্তমান domain নির্দেশনা](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site) অনুযায়ী দিন। প্রয়োজনীয় DNS/certificate প্রস্তুত হলে HTTPS চালু করুন। Domain বদলালে browser origin বদলায়, তাই আগের progress JSON export এবং নতুন address-এ import লাগতে পারে।

## ৬. Upgrade, backup ও offline audio

বিদ্যমান curriculum ID এবং progress schema রাখা হয়েছে। Source/audio update ও user progress আলাদা; একই site ও browser-এ থাকলে update করার জন্য progress reset দরকার নেই। আগে parent dashboard থেকে progress JSON এবং drawing studio থেকে artwork PNG আলাদাভাবে রাখুন। Progress backup-এ ছবি থাকে না।

চূড়ান্ত প্যাকেজে narration প্রতিস্থাপন করা হলে audio cache version বদলায়। এমন app update গ্রহণ করার পরে **offline audio আবার download/prepare করুন**। Build script catalogue ও audio bytes থেকে version হিসাব করে, তাই একই filename-এ নতুন recording থাকলেও নতুন cache লাগে। শুধু UI বদলে audio অপরিবর্তিত থাকলে সেটি পুনর্ব্যবহার করা যায়।

Core cache-এর সঙ্গে সাতটি animal call প্রস্তুত হয়। সম্পূর্ণ narration cache সফল হওয়ার পরে connection বন্ধ করে reload, পাঠ, explorer ও audio playback পরীক্ষা করুন। Browser storage pressure বা incomplete download-এর কারণে offline asset অনুপস্থিত হতে পারে; app-এ দেখানো preparation state দেখুন।

Gallery একই browser/site-এর সব প্রোফাইলে shared এবং সর্বোচ্চ ছয়টি ছবি রাখে। Full gallery পুরোনো ছবি নিজে থেকে মুছে দেয় না; ছবি মুছতে স্পষ্ট user action লাগে। Browser data মুছে দেওয়া, অন্য profile বা অন্য origin ব্যবহার করা progress হারানোর সম্ভাব্য কারণ।

## ৭. নতুন narration তৈরি

Normal build model চালায় না। কথ্য text বা vocabulary বদলালে narration catalogue export, নতুন clips তৈরি, manifest/receipt যাচাই এবং production rebuild দরকার। নতুন পদ্ধতি **`scripts/generate-neural-audio.py`**, source registry **`scripts/neural-audio-sources.json`** এবং dependency list **`scripts/requirements-neural-audio.txt`** ব্যবহার করে। Platform-specific command ও model preparation [VOICE-0.3.0.md](VOICE-0.3.0.md)-তে আছে।

৩ ডিসেম্বর ২০২৬-এ Google AI Studio-এর **Fola** voice, `gemini-3.8-flash-tts` model-এর ৩১ সেকেন্ডের নমুনা ব্যবহারকারী পছন্দ করেছেন। এই নমুনাই পছন্দের কণ্ঠের ভিত্তি; **সম্পূর্ণ replacement pack এখনও সংগ্রহ, যাচাই বা অ্যাপে সংযোজন হয়নি**। পুরোনো IndicTiny/Kokoro candidate অনুমোদিত নয়। বর্তমান অবস্থা [VOICE_STATUS.md](VOICE_STATUS.md)-তে আছে। পূর্ণ release catalogue **১,৭৭৯ phrase—৯০৫ বাংলা ও ৮৭৪ ইংরেজি**। শুধু নমুনার অনুমোদন বা generator সফল হওয়া দিয়ে সব শব্দের উচ্চারণ, পূর্ণ coverage ও playback যাচাই প্রমাণ হয় না। Final audio ছাড়া এই draft-কে সম্পূর্ণ audio update হিসেবে publish করবেন না।

পুরোনো `scripts/generate-audio.mjs` ছিল legacy synthetic production-এর জন্য। নতুন narration প্রকাশের সময় ভুল করে সেই পুরোনো generator চালিয়ে neural assets প্রতিস্থাপন করবেন না। Runtime default recording ব্যবহার করে; device voice explicit setting। Remote voice permission আলাদা এবং default-এ বন্ধ।

## ৮. সমস্যা হলে

| সমস্যা                     | কী দেখবেন                                                                                      |
| ------------------------- | ---------------------------------------------------------------------------------------------- |
| `npm` নেই বা install ব্যর্থ | Node version, terminal restart, network ও lockfile                                             |
| ফাঁকা page বা asset 404    | Build result, HTTP(S) URL, সম্পূর্ণ `dist/` এবং browser console                                   |
| Pages 404 / পুরোনো release | Pages Source, Actions build/deploy ফল, branch/commit এবং app update control                    |
| বাংলা ভাঙা বা বাক্স        | Local font files ও font request সফল কি না                                                      |
| অডিও নেই                  | Voice setting, volume, explicit listen tap, release manifest, clip request ও cache preparation |
| পুরোনো robotic voice       | Recording mode বেছে নিন; নতুন app/audio update ও recache হয়েছে কি না দেখুন                       |
| Progress নেই              | একই browser/profile/origin কি না; site data মুছে গেছে কি না; JSON backup import                 |
| Install button নেই        | Browser/platform support; সাধারণ browser-এ website ব্যবহার করা যায়                              |

সব test pass বা সব device verified ধরনের দাবি বর্তমান QA ছাড়া যোগ করবেন না। Screenshots-এর সংস্করণ উল্লেখ করুন; পুরোনো project/LinkedIn draft ব্যবহার করলে সংখ্যা, voice description এবং live link আগে আপডেট করুন।

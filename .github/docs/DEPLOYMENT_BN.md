# টুকি চালু করা, GitHub-এ রাখা ও প্রকাশের নির্দেশনা

এই গাইডটি **Tuki 0.2.0** সোর্স প্যাকেজের জন্য। অ্যাপটি React, TypeScript ও Vite দিয়ে তৈরি। এই সংস্করণে আলাদা সার্ভার, ডেটাবেস, API key বা paid service লাগে না। আপনার নিজের GitHub অ্যাকাউন্টে repository তৈরি ও deployment করা এই ফাইল লেখার মাধ্যমে সম্পন্ন হয়নি।

০.১.০ সোর্সের ওপর করা সংশোধনগুলো [০.২.০ অডিটে](AUDIT-0.2.0.md) এবং বাস্তবে চালানো পরীক্ষা ও সীমাবদ্ধতা [QA প্রতিবেদনে](QA.md) আছে। Desktop ও সীমিত browser viewport-এ দেখা ফলকে বাস্তব Android/iOS, touch বা stylus পরীক্ষার ফল বলা যাবে না।

## ১. কোন ফাইল কোথায় থাকবে

সোর্স ZIP extract করার পর যে ফোল্ডারে `package.json`, `package-lock.json`, `src`, `public` এবং `.github` আছে, সেটিই প্রজেক্টের মূল ফোল্ডার।

| অংশ                 | কাজ                                                                      |
| ------------------- | ------------------------------------------------------------------------ |
| `src/`              | অ্যাপের সম্পূর্ণ React/TypeScript সোর্স                                       |
| `public/`           | ফন্ট, আইকন, অডিও ও অন্যান্য static asset                                    |
| `scripts/`          | build/offline এবং প্রয়োজনে অডিও তৈরির script                              |
| `.github/`          | CI, Pages deployment ও issue/PR template                                 |
| `docs/`             | গবেষণা, architecture, feature scope, QA ও গাইড                           |
| `package-lock.json` | যাচাইযোগ্য একই dependency installation ধরে রাখার lockfile                 |
| `dist/`             | `npm run build` চালালে তৈরি হওয়া প্রকাশযোগ্য website                       |
| `node_modules/`     | `npm ci`-এর মাধ্যমে তৈরি dependency; GitHub/source ZIP-এ দেওয়ার দরকার নেই |

ZIP ফাইলটি শুধু GitHub-এ upload করলে GitHub সেটিকে নিজে extract করে website বানাবে না। সোর্স ফোল্ডারের ফাইলগুলো repository-তে দিতে হবে।

## ২. নিজের কম্পিউটারে চালানো

**Node.js 24 LTS** এবং npm ব্যবহার করুন। কমান্ডগুলো Terminal, PowerShell অথবা VS Code terminal-এ চালানো যাবে। প্রজেক্টের ফোল্ডারে terminal খুলে প্রথমে যাচাই করুন:

```bash
node --version
npm --version
```

তারপর:

```bash
npm ci
npm run dev
```

টার্মিনালে Vite যে ঠিকানা দেখাবে সেটি ব্রাউজারে খুলুন। `index.html`-এ double-click করে `file://` থেকে চালানোর চেষ্টা করবেন না; JavaScript module ও service worker-এর জন্য HTTP(S) ঠিকানা দরকার।

প্রথমবার dependency নামাতে ইন্টারনেট লাগবে। পরের সাধারণ development session-এ সবকিছু নতুন করে install করতে হবে না। `package.json` বা lockfile বদলালে আবার `npm ci` করুন।

## ৩. প্রকাশের আগে build ও পরীক্ষা

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run preview
```

`npm run preview` যে ঠিকানা দেখাবে সেখানে production build দেখুন। বাংলা/ইংরেজি পরিবর্তন, একটি পাঠ ও কুইজ, একটি গেম, লেখার বোর্ড, ছবি save/download, parent dashboard এবং backup/restore দেখে নিন।

PWA/offline পরীক্ষা production build-এ করুন। অ্যাপ সম্পূর্ণ খোলার পরে settings-এ offline প্রস্তুতি দেখুন। সব অডিও রাখতে সংশ্লিষ্ট download control ব্যবহার করুন। তারপর সংযোগ বন্ধ করে reload, পাঠ, গেম ও আঁকা পরীক্ষা করুন। আগে cache না হওয়া অডিও offline-এ পাওয়া নাও যেতে পারে।

প্রজেক্ট প্রস্তুতের সময় আসলে কোন পরীক্ষা চালানো হয়েছে তা `docs/QA.md`-এ দেখুন। আপনার কম্পিউটারে পরীক্ষা না চালিয়ে নতুন করে “সব test passed” লিখবেন না।

## ৪. GitHub repository তৈরি

আপনার জন্য প্রস্তাবিত নাম: **`ThisRobiul/tuki-learns`**। এটি একটি প্রস্তাব; repository-টি আগে থেকেই তৈরি হয়েছে বলে ধরে নেবেন না।

GitHub-এ sign in করে **New repository** খুলুন। নাম দিন `tuki-learns`, public করতে চাইলে **Public** নির্বাচন করুন। এই সোর্সে README, licence ও ignore file আছে, তাই খালি repository বানালে প্রথম push সহজ হয়।

Git ব্যবহারের উদাহরণ, শুধু নতুন extract করা সোর্স ফোল্ডারের ভেতর:

```bash
git init
git branch -M main
git add .
git commit -m "Prepare Tuki 0.2.0 learning app"
git remote add origin https://github.com/ThisRobiul/tuki-learns.git
git push -u origin main
```

আপনার repository নাম/মালিক আলাদা হলে remote URL সেই অনুযায়ী বদলান। GitHub-এর স্বাভাবিক sign-in বা credential manager ব্যবহার করুন; token কোডে বা README-তে লিখবেন না।

ফোল্ডারটি আগে থেকেই Git repository হলে আগে `git status` এবং `git remote -v` দেখে নিন। বিদ্যমান remote-এর ওপর না বুঝে নতুন remote যোগ বা force-push করবেন না।

GitHub Desktop দিয়েও **Add an existing repository** করে সোর্স publish করা যায়। কোন পদ্ধতিই ব্যবহার করুন, `node_modules`, ব্যক্তিগত backup, `.env` বা credential upload করবেন না। `.github` ফোল্ডারটি অবশ্যই রাখুন—নামের শুরুতে dot থাকায় কিছু file manager-এ এটি লুকানো থাকতে পারে।

## ৫. GitHub Pages চালু করা

Repository-এর **Settings → Pages → Build and deployment → Source** থেকে **GitHub Actions** নির্বাচন করুন। **Actions** tab-এ **Deploy to GitHub Pages** workflow খুলে **Run workflow** দিন। `main`-এ পরবর্তী push-এও এটি চলবে। সফল deployment job-এর দেওয়া URL-ই live ঠিকানা। [GitHub-এর official workflow নির্দেশনা](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)।

যদি repository ঠিক `ThisRobiul/tuki-learns` হয়, সাধারণ project-site ঠিকানার ধরন হবে:

```text
https://thisrobiul.github.io/tuki-learns/
```

**এটি প্রত্যাশিত ঠিকানার উদাহরণ; সফল deployment দেখার আগে live link হিসেবে প্রচার করবেন না।**

Workflow প্রথমবার Pages configuration-এর কারণে ব্যর্থ হলে Source নির্বাচন করার পরে আবার চালান। কোনো secret/token যোগ করে অন্ধভাবে সমস্যা ঢাকার চেষ্টা করবেন না; failed step-এর error পড়ুন।

### `base` পরিবর্তন লাগবে কি?

বর্তমান `vite.config.ts`-এ `base: './'` আছে এবং app route hash-ভিত্তিক। যেমন:

```text
https://thisrobiul.github.io/tuki-learns/#/learn/bangla
```

এই source release-এর জন্য repository-এর নাম দিয়ে আলাদা `base` বসানোর প্রয়োজন নেই। asset URL বা router পাল্টালে subdirectory hosting পুনরায় পরীক্ষা করতে হবে।

### Workflow কী করে?

`ci.yml` typecheck, lint, unit/content tests, production dependency audit ও build চালায়। এর manual input দিয়ে browser tests আলাদাভাবে চালানো যায়। `deploy.yml` source যাচাই করে `dist/` Pages artifact হিসেবে upload করে এবং কেবল deploy job-এ Pages/OIDC permission ব্যবহার করে।

Workflow definition ফাইলে থাকা মানে আপনার account-এ workflow ইতিমধ্যে সফল হয়েছে—এমন নয়। **Actions** tab-এর নিজের run result দেখুন।

## ৬. নিজের domain যুক্ত করা

প্রথমে Pages-এর default ঠিকানায় সাইট সচল করুন। তারপর repository **Settings → Pages → Custom domain**-এ নিজের domain দিন। [GitHub-এর official custom-domain নির্দেশনা](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) অনুযায়ী DNS দিন।

উদাহরণ: `learn.example.com` subdomain-এর `CNAME` target হবে `thisrobiul.github.io`—এখানে repository-এর `/tuki-learns` অংশ দেবেন না। Root domain-এর জন্য provider-supported `ALIAS`/`ANAME` অথবা GitHub-এর current `A`/`AAAA` values ব্যবহার করুন। DNS values দেওয়ার আগে linked official table দেখুন। Domain verification এবং available হলে **Enforce HTTPS** সম্পন্ন করুন।

Custom Actions publishing-এ domain-এর মূল configuration হলো Pages settings। চাইলে distribution-এ domain record রাখার জন্য `public/CNAME` ফাইলে শুধু domain name দিন; build এটি `dist/CNAME`-এ কপি করবে। **শুধু এই ফাইল লিখলে DNS, ownership verification বা Pages domain setting সম্পন্ন হয় না।** আগে নিজের domain না থাকলে `CNAME` তৈরি করবেন না।

## ৭. Source ZIP ও ready-build ZIP-এর পার্থক্য

**Source ZIP** থেকে কোড বদলানো, পরীক্ষা ও নতুন build করা যায়। এতে `node_modules` থাকা দরকার নেই; `npm ci` সেটি তৈরি করবে। মূল `public/audio` ও font/icon assets বাদ দেবেন না।

কোনো **ready-build ZIP** দেওয়া থাকলে তার `dist`-এর static files সরাসরি উপযুক্ত HTTPS hosting-এ upload করা যায়। `dist` কোড সম্পাদনার মূল উৎস নয়। Build-কে offline app বলা হলেও প্রথমবার browser cache তৈরি ও প্রয়োজনীয় অডিও download করা লাগে; ZIP double-click করে service-worker installation হয় না।

## ৮. নতুন সংস্করণ প্রকাশ

সোর্সে পরিবর্তন করুন, সংশ্লিষ্ট পরীক্ষা ও build চালান, commit করে `main`-এ push করুন। Workflow সফল হলে নতুন website প্রকাশিত হবে। ইনস্টল করা app নতুন service worker পেলে update control দেখাতে পারে।

Content/card ID বদলালে আগের progress-এর সম্পর্ক ভেঙে যেতে পারে। অডিওর ভাষা/বাক্য বদলালে audio manifest এবং সংশ্লিষ্ট clips পুনরায় তৈরি করে নতুন production build করুন। Build script অডিওর filename ও bytes থেকে আলাদা audio version তৈরি করে; একই filename-এর recording বদলালেও নতুন build-এ সেই পরিবর্তন ধরা হয়।

ডেটা হারানো এড়াতে ব্যবহারকারীকে parent dashboard থেকে progress backup এবং drawing studio থেকে artwork download করতে দিন। একই browser ও site-এর সব প্রোফাইল একটি gallery ব্যবহার করে। সেখানে সর্বোচ্চ ছয়টি ছবি রাখা যায়; পূর্ণ হলে কোনো ছবি নিজে থেকে মুছে যায় না। নতুন ছবি রাখতে আগে অপ্রয়োজনীয় একটি ছবি স্পষ্টভাবে মুছতে হবে, অথবা বর্তমান ছবিটি download করে রাখতে হবে। Download করলে gallery-র সংরক্ষিত ছবি নিজে থেকে মুছে যায় না। Progress JSON backup-এ artwork থাকে না।

App asset update ও user progress migration আলাদা বিষয়। শুধু UI বা অ্যাপের কোড বদলালে একই audio-content version-এর cache পুনরায় ব্যবহার হয়। অডিও ফাইলের তালিকা বা bytes বদলালে নতুন audio version তৈরি হয় এবং পুরোনো audio cache সরানো হয়; তখন প্রয়োজনীয় অডিও আবার offline-এ সংরক্ষণ করতে হবে। পুরোনো ০.১.০ cache থেকে upgrade করার সময়ও আবার অডিও সংরক্ষণ লাগতে পারে। Progress আলাদা local storage-এ থাকে। Browser storage মুছে গেলে বা জায়গার অভাবে cache সরালে offline সুবিধা প্রভাবিত হতে পারে।

## ৯. অডিও নতুন করে তৈরি করতে হলে

সাধারণ ব্যবহার/deployment-এ এই ধাপের দরকার নেই। এই ০.২.০ প্যাকেজে **১,১২৯টি synthetic audio clip** আছে। Included audio-সহ app চলবে। নতুন curriculum বা narration যোগ করলে **Node 24**, `ffmpeg` এবং build-time eSpeak module লাগবে। Browser bundle-এ speech engine যোগ করবেন না।

ঐচ্ছিক tool installation, production manifest/lockfile না বদলে:

```bash
npm install --no-save --package-lock=false @echogarden/espeak-ng-emscripten@0.3.5
node scripts/generate-audio.mjs
npm run build
```

`ffmpeg` আগে থেকে command path-এ থাকতে হবে। আলাদা tool directory ব্যবহার করলে `TUKI_ESPEAK_MODULE` environment variable-এ importযোগ্য module path দিন। সাধারণ `npm ci` পরে temporary unsaved tool সরিয়ে দিতে পারে; এটি প্রত্যাশিত।

আসল engine/voice settings এবং generated clip count `public/audio/build-info.json`-এ থাকবে। Audio creation সফল হওয়া উচ্চারণ শিক্ষক দিয়ে যাচাই হওয়ার সমান নয়। বিস্তারিত `CONTENT_LICENSE.md` ও `CURRICULUM.md`-এ আছে।

## ১০. সাধারণ সমস্যা

| সমস্যা                  | কী দেখবেন                                                                                        |
| ---------------------- | ------------------------------------------------------------------------------------------------ |
| `npm` পাওয়া যাচ্ছে না   | Node installation শেষ করে terminal নতুন করে খুলুন; `node --version` দেখুন                            |
| `npm ci` ব্যর্থ          | Node version, registry/network এবং lockfile পরিবর্তন হয়েছে কি না দেখুন                             |
| ফাঁকা পেজ               | browser console, build result এবং `file://`-এর বদলে server URL ব্যবহার হচ্ছে কি না দেখুন            |
| Pages 404              | Actions deployment সফল কি না, সঠিক repository URL এবং Pages Source দেখুন                          |
| বাংলা ভাঙা/বক্স দেখা    | `public/fonts` বাদ পড়েছে কি না এবং font request সফল কি না দেখুন                                   |
| অডিও নেই               | voice setting, explicit listen tap, offline audio download এবং device voice availability দেখুন    |
| পুরোনো সংস্করণ           | app update control ব্যবহার করুন; দরকারে progress backup নিয়ে service-worker/cache অবস্থা পরীক্ষা করুন |
| progress নেই           | একই browser/profile/origin কি না দেখুন; private browsing বা site data clearing হয়েছে কি না দেখুন   |
| app install option নেই | browser/platform support দেখুন; website browser-এ ব্যবহার করা যাবে                                 |

## ১১. Repository প্রকাশের পর ছোট setup

README-র project links নিজের সফল repository/deployment URL দিয়ে পূরণ করুন। GitHub repository description ও topics দিন, screenshots যোগ করুন, licence notices রাখুন। **Security → private vulnerability reporting** চালু করুন; source file একা এই setting চালু করতে পারে না। [Official reporting setup](https://docs.github.com/en/code-security/how-tos/report-and-fix-vulnerabilities/configure-vulnerability-reporting/configure-for-a-repository)।

LinkedIn-এ প্রকাশের জন্য `docs/LINKEDIN.md` ব্যবহার করুন। সেখানে live link এবং repository link শুধুমাত্র যাচাই করার পর বসাবেন।

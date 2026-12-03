# এখান থেকে শুরু করুন — টুকি ০.৩.০

**টুকি / Tuki** হলো ৩–৯ বছর বয়সী শিশুদের জন্য বাংলা শেখাকে অগ্রাধিকার দেওয়া একটি শিক্ষামূলক ওয়েব অ্যাপ। পাঠ, গেম, গল্প, লেখার অনুশীলন, আঁকার স্টুডিও ও অভিভাবকের নিয়ন্ত্রণের সঙ্গে এবার যোগ হয়েছে **১২টি বিভাগে ১৬৪টি বাংলা–ইংরেজি শব্দ**, শরীরের অঙ্গ চেনা এবং নতুন কণ্ঠ তৈরির ব্যবস্থা। সাধারণ ব্যবহার বা hosting-এর জন্য আলাদা application server, database বা API key লাগে না।

বিদ্যমান repository: [ThisRobiul/tuki-learns](https://github.com/ThisRobiul/tuki-learns)। এই গাইড বা ZIP পাওয়া মানেই ০.৩.০ সংস্করণ GitHub বা live website-এ পৌঁছে গেছে—এমন নয়। চালানো পরীক্ষা, অডিও তৈরির ফল এবং প্রকাশের যাচাই [QA প্রতিবেদনে](QA.md) দেখুন।

## ১. প্যাকেজ বেছে নিন

| উদ্দেশ্য                                           | প্যাকেজ ও ব্যবহার                                                                                          |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| কোড বা কনটেন্ট বদলানো, build তৈরি, GitHub-এ আপডেট | **Source ZIP** extract করে `package.json` থাকা ফোল্ডারে কাজ করুন।                                          |
| প্রস্তুত website HTTPS hosting-এ রাখা               | **Website ZIP**-এর প্রকাশযোগ্য ফোল্ডার ব্যবহার করুন; `index.html`, অডিও, ফন্ট ও অন্য asset-এর অবস্থান অক্ষত রাখুন। |

শুধু HTML বা ZIP ফাইল GitHub-এ upload করলে পুরো অ্যাপ প্রকাশিত হবে না। GitHub Pages-এর জন্য source ও দেওয়া workflow ব্যবহার করার ধাপ [deployment গাইডে](DEPLOYMENT_BN.md) আছে। ভবিষ্যতের পরিবর্তনের জন্য source সংরক্ষণ করুন।

## ২. নিজের কম্পিউটারে চালান

Node.js 24 এবং npm ব্যবহার করুন। Extract করা source-এর `package.json`, `src/` ও `public/` থাকা ফোল্ডারে terminal খুলুন:

```bash
npm ci
npm run dev
```

Vite যে ঠিকানা দেখায় সেটি browser-এ খুলুন। প্রথমবার dependency নামাতে ইন্টারনেট লাগবে। Source ZIP-এ `node_modules` না থাকা স্বাভাবিক।

প্রকাশযোগ্য build ও preview:

```bash
npm run build
npm run preview
```

Build-এর ফল `dist/`-এ থাকে। **`index.html` double-click করে `file://` থেকে চালাবেন না।** JavaScript module ও service worker-এর জন্য HTTP(S) দরকার। Offline আচরণ production preview বা প্রকাশিত HTTPS site-এ যাচাই করুন।

পরিবর্তিত source যাচাই করতে:

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

সাধারণ build দেওয়া অডিও ফাইল ব্যবহার করে; নিজে speech model চালায় না। নতুন অডিও তৈরির কাজ আলাদা, যার নির্দেশনা [ভয়েস গাইডে](VOICE-0.3.0.md) আছে। সম্পূর্ণ `public/audio/`, `public/sounds/` ও তাদের manifest/credits অক্ষত রাখুন।

## ৩. আগের সংস্করণ থেকে আপডেট

1. আগের অ্যাপের অভিভাবক অংশ থেকে **progress JSON backup** download করুন।
2. আঁকার স্টুডিও থেকে দরকারি ছবিগুলো **PNG হিসেবে আলাদা download** করুন। Progress JSON-এ artwork থাকে না।
3. একই browser, browser profile ও site address ব্যবহার করুন। `localhost`, GitHub Pages ও custom domain আলাদা storage ব্যবহার করে; অন্য ঠিকানায় যেতে হলে backup import লাগতে পারে।
4. নতুন সংস্করণ চালু হলে app-এর update control ব্যবহার করুন। সঠিক প্রোফাইল, আগের শেখার ফল এবং সংরক্ষিত ছবি আছে কি না দেখুন।
5. **যে আপডেটে অডিও প্রতিস্থাপিত হয়েছে, সেটি নেওয়ার পরে offline audio আবার প্রস্তুত করুন।** Download শেষ হওয়ার পরে সংযোগ বন্ধ করে reload ও playback পরীক্ষা করুন।

এই আপডেট পুরোনো curriculum ID এবং progress schema ধরে রাখে। App/audio cache ও progress আলাদা; cache আপডেট মানেই progress reset নয়। তবে browser data মুছে দিলে বা অন্য browser/origin ব্যবহার করলে আগের তথ্য নিজে থেকে আসবে না।

একই browser ও site-এর সব প্রোফাইল সর্বোচ্চ ছয়টি ছবির একটি gallery ভাগ করে। পূর্ণ হলে পুরোনো ছবি নিজে থেকে মুছে যায় না। নতুন ছবি রাখতে অপ্রয়োজনীয় ছবি স্পষ্টভাবে মুছুন, অথবা বর্তমান ছবিটি download করুন। Download করলে gallery-র সংরক্ষিত কপি মুছে যায় না।

## ৪. শব্দ, শরীর ও উচ্চারণ শেখা

নেভিগেশন থেকে শব্দ শেখার বিভাগ খুলুন; সরাসরি route **`#/explore`**। প্রাণী, পাখি, জলজ প্রাণী, পোকামাকড়, শরীর, ফল, সবজি, ফুল–গাছপালা, যানবাহন, দৈনন্দিন জিনিস, পরিবার ও পেশা থেকে বিভাগ বেছে নিন। বাংলা বা ইংরেজি শব্দ দিয়ে খুঁজতে পারবেন। প্রতিটি entry-তে দুই ভাষায় নাম ও একটি ছোট তথ্য আছে। বিভাগভিত্তিক অনুবাদ মেলানোর অনুশীলন এবং শরীরের ২৪টি অংশ চেনার interactive view আছে। সরাসরি body বিভাগ খুলতে `#/explore/body` এবং চোখের entry খুলতে `#/explore/body/vocab-body-eye` ব্যবহার করা যায়। ভেতরে card বদলালেই address bar বদলায় না; নির্দিষ্ট entry শেয়ার করতে তার deep-link address ব্যবহার করুন।

বাংলা ও ইংরেজির শোনার control আলাদা। প্রথমে অ্যাপের সঙ্গে দেওয়া recording ব্যবহার হয়; settings থেকে device voice বেছে নেওয়া যায়। ধীরে শুনলে recording-এর pitch ধরে রাখার ব্যবস্থা আছে। শব্দের emoji একটি পরিচিতির ইঙ্গিত; কয়েকটি entry একই সাধারণ প্রতীক ব্যবহার করে, তাই সেটিকে নির্ভুল প্রজাতির ছবি ধরে নেবেন না।

**৩ ডিসেম্বর ২০২৬: Google AI Studio-এর Fola কণ্ঠে তৈরি ৩১ সেকেন্ডের নমুনা ব্যবহারকারী শুনে পছন্দ করেছেন।** Model ছিল `gemini-3.8-flash-tts`; স্বাভাবিক বাংলাদেশের বাংলা বলার নির্দেশনা দেওয়া হয়েছিল। এটি শুধু সেই নমুনার অনুমোদন। **সম্পূর্ণ অডিও প্যাক এখনও সংগ্রহ বা অ্যাপে সংযোজন হয়নি; অ্যাপে পুরোনো narration রয়েছে।** মূল অডিও ফাইল transfer-এর ধাপ বাকি। আগের IndicTiny/Kokoro batch সংরক্ষিত আছে, অনুমোদিত replacement নয়। বিস্তারিত [বর্তমান কণ্ঠের অবস্থা](VOICE_STATUS.md)-তে দেখুন। এই AI কণ্ঠকে মানুষের studio recording বা স্বাধীন শিক্ষক-যাচাইকৃত সম্পূর্ণ pack বলা হচ্ছে না। প্যাকেজে **সাতটি প্রকৃত পশু–পাখির ডাক** যোগ করা হয়েছে; এগুলো spoken name থেকে আলাদা CC0 recording।

Release-এর প্রয়োজনীয় narration catalogue-এ **১,৭৭৯টি phrase: ৯০৫টি বাংলা ও ৮৭৪টি ইংরেজি**। কতটি clip তৈরি ও যাচাই হয়েছে, তার প্রমাণ `public/audio/`-এর manifest/build receipt এবং [QA](QA.md)-তে দেখুন। সংখ্যা মিলে গেলেই প্রতিটি উচ্চারণ সঠিক প্রমাণ হয় না।

## ৫. Offline ব্যবহার

প্রথমবার online-এ অ্যাপ খুলে core preparation সফল হতে দিন। সাতটি animal call core cache-এর অংশ; সব narration offline-এ পেতে সম্পূর্ণ audio download control ব্যবহার করুন। Download সফল হওয়ার আগে সব অডিও offline-এ থাকবে ধরে নেবেন না। Browser জায়গা খালি করতে cache সরাতে পারে।

Remote device voice চালুর অনুমতি default-এ বন্ধ। সেটি চালু করলে device voice provider-এর কাছে উচ্চারণের text যেতে পারে। দেওয়া recording চালাতে live speech API লাগে না। Sound/voice setting, volume এবং একটি সরাসরি listen tap পরীক্ষা করুন যদি অডিও না শোনা যায়।

## ৬. সঠিক পরিধি ও ছোট পরীক্ষা

| অংশ                    | এই সংস্করণের পরিধি                                                                                                    |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------- |
| মূল শেখার পাঠ           | ৫০টি পাঠ, ৪১০টি কার্ড, ১৫১টি পাঠের প্রশ্ন                                                                               |
| নতুন শব্দভান্ডার          | ১২ বিভাগে ১৬৪টি entry; বাংলা–ইংরেজি নাম ও তথ্য                                                                        |
| মোট কার্ড ও শব্দের entry | **৫৭৪টি**; এটি পাঠের সংখ্যা নয়                                                                                        |
| গল্প ও ছড়া              | ৪টি মৌলিক গল্প, ২টি মৌলিক ছড়া, ১৮টি বোঝার প্রশ্ন                                                                        |
| গেম                    | আগের ৮টি শিক্ষামূলক activity; explorer-এর category practice অতিরিক্ত                                                    |
| শরীর চেনা              | ২৪টি নামযুক্ত target                                                                                                   |
| লেখার guide            | ২৬টি English capital ও ১০টি English digit-এর stroke যাচাই; বাংলা, ছোট হাতের ইংরেজি ও বাংলা সংখ্যায় নমুনা দেখে practice |

একটি নতুন শব্দ খুঁজুন, দুই ভাষায় নাম ও তথ্য শুনুন, category practice করুন, body view খুলুন এবং একটি প্রকৃত animal call শুনুন। তারপর পুরোনো একটি পাঠ, quiz, গেম, ছবি save/PNG download ও parent dashboard পরীক্ষা করুন। নাম/তথ্য শোনানোর সময় অস্বাভাবিক উচ্চারণ পেলে শব্দ, ভাষা ও ব্যবহৃত voice mode লিখে রাখুন।

বাস্তব ফোন/tablet-এর touch, stylus, installation ও offline আচরণ নিজের ব্যবহারের পরিবেশে যাচাই করুন। Desktop-এর ছোট viewport সেই পরীক্ষার বিকল্প নয়। ইংরেজি phonics প্রাথমিক পরিচিতি; বাংলা ও lowercase লেখা স্বয়ংক্রিয় stroke পরীক্ষার আওতায় নয়। টুকি একটি সহায়ক learning library; পূর্ণ স্কুল সিলেবাস বা certified assessment নয়।

বর্তমান automated/browser test-এর সংখ্যা ও ফল শুধু [QA](QA.md) থেকে নিন। পুরোনো ০.২.০-এর test count এই সংস্করণের ফল হিসেবে ব্যবহার করবেন না।

## ৭. দরকারি নথি

- [GitHub Pages, local setup ও custom-domain নির্দেশনা](DEPLOYMENT_BN.md)
- [নতুন শব্দভান্ডারের তালিকা ও review সীমা](VOCABULARY-0.3.0.md)
- [Neural voice-এর উৎস, licence ও regeneration](VOICE-0.3.0.md)
- [চালানো পরীক্ষা ও প্রকাশের অবস্থা](QA.md)
- [ফিচারের পরিধি](RELEASE_SCOPE.md)
- [ঐতিহাসিক ০.২.০ অডিট](AUDIT-0.2.0.md)
- [কনটেন্ট ও asset-এর licence](CONTENT_LICENSE.md)

কোড MIT এবং মূল শিক্ষামূলক কনটেন্ট ও artwork CC BY 4.0। Voice model ও বাইরের recording-এর শর্ত আলাদা provenance-এ আছে; পুনর্বিতরণের সময় attribution ও third-party notices রাখুন।

# টুকি 0.2.0 — গভীর অডিট ও সংশোধন

**তারিখ:** ২ ডিসেম্বর ২০২৬ · **ভিত্তি:** সরবরাহ করা Tuki 0.1.0 source ও website ZIP · **ফল:** সংশোধিত 0.2.0 source এবং production website build

এই অডিটে কোড পড়ে সমস্যা শনাক্ত করার পাশাপাশি ত্রুটির পরিস্থিতি পুনরায় তৈরি, নির্দিষ্ট regression test, production build এবং ব্রাউজারে নির্বাচিত ব্যবহারপ্রবাহ পরীক্ষা করা হয়েছে। কনটেন্ট, গেম/অভিভাবক অংশ এবং লেখা/আঁকার অংশ আলাদাভাবে পর্যালোচনা করার পর একত্রে যাচাই করা হয়েছে। পরীক্ষার সংখ্যা, build মাপ ও ব্রাউজারে যা দেখা গেছে তার চূড়ান্ত রেকর্ড [QA.md](QA.md)-তে আছে; পুরোনো ফল [QA-v0.1.0.md](QA-v0.1.0.md)-তে রাখা হয়েছে।

## সবচেয়ে গুরুত্বপূর্ণ ফল

আগের সংস্করণে শিশুর অসমাপ্ত চেষ্টা বা আঁকা হারানো, অন্য ট্যাবের নতুন অগ্রগতি পুরোনো ডেটায় চাপা পড়া, না শুনেও শোনার খেলায় যোগ্যতা পাওয়া এবং ভাগ্যনির্ভর মেমোরি ফলকে দক্ষতার শতাংশ হিসেবে দেখা—এ ধরনের বাস্তব সমস্যা ছিল। সংশোধনে কাজ সংরক্ষণ, ফলাফলের অর্থ এবং শিশুর নিজের গতিতে অনুশীলনকে অগ্রাধিকার দেওয়া হয়েছে।

মূল ব্র্যান্ড, বাংলা-প্রধান অভিজ্ঞতা, ৫০টি পাঠ, ৮টি খেলা এবং backend ছাড়াই ব্যবহার করার কাঠামো রাখা হয়েছে। এগুলো এখনও সম্পূরক অনুশীলন; পূর্ণ স্কুল সিলেবাস, স্বীকৃত মূল্যায়ন বা সম্পূর্ণ মানব-যাচাইকৃত উচ্চারণের দাবি করা হচ্ছে না।

## ১. অগ্রগতি, প্রোফাইল ও সংরক্ষণ

| সমস্যা                                                            | কীভাবে সংশোধন করা হয়েছে                                                                                 | কেন প্রয়োজন                                 |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| দুটি ট্যাবের পুরোনো state একে অপরের নতুন অগ্রগতি মুছে দিতে পারত        | প্রতিটি পরিবর্তন সর্বশেষ সংরক্ষিত state-এর ওপর প্রয়োগ; সমর্থিত ব্রাউজারে Web Locks দিয়ে লেখার ক্রম নিয়ন্ত্রণ      | আলাদা ট্যাবে শেষ করা পাঠ দুটিই রাখা          |
| একটি save ব্যর্থ হওয়ার পর recovery-তে অন্য ট্যাবের কাজ হারাত         | ব্যর্থ functional পরিবর্তনগুলো নতুন persisted state-এর ওপর পুনরায় প্রয়োগ; পুরোনো পুরো snapshot দিয়ে overwrite নয় | quota/সংরক্ষণ সমস্যার পরও সঠিক পুনরুদ্ধার       |
| commit-এর সময় updater ব্যর্থ হলে pending queue আটকে যেত            | ব্যর্থ operation বাদ, error state প্রকাশ, pending counter সব অবস্থায় শেষ করা                                | পরের বৈধ save এবং external update চালু রাখা |
| একই সময়ে দুটি প্রোফাইল মুছলে শেষ প্রোফাইলও মুছে যাওয়ার চেষ্টা হতে পারত | commit-এর সর্বশেষ state-এ final-profile guard; UI-তে কারণসহ নিষ্ক্রিয় delete                               | সবসময় ব্যবহারযোগ্য একটি প্রোফাইল রাখা         |
| backup import-এর প্রভাব অস্পষ্ট ছিল                                 | filename, profile ও settings replacement preview; online voice পুনরায় চালু করার আলাদা unchecked পছন্দ      | ব্যবহারকারী কী বদলাবে তা বুঝে restore করবেন  |
| পুরোনো ফলের শিরোনাম ও পুনরায় অনুশীলন অসুবিধাজনক ছিল                  | পরিচিত activity title বর্তমান ভাষায়; activity filter এবং সঠিক level/practice-language-এ ফেরার বোতাম      | অভিভাবকের রিপোর্ট থেকে কার্যকর অনুশীলনে যাওয়া |

Web Locks না থাকলে fresh-read merge থাকে, কিন্তু সমর্থনহীন ব্রাউজারে ঠিক একই মুহূর্তে দুটি writer-এর সম্পূর্ণ serial execution নিশ্চিত করা যায় না। Browser data মুছে গেলে local progress/gallery ফেরত আনার cloud backup নেই। Progress JSON export ও artwork PNG আলাদাভাবে রাখার নির্দেশনা আপডেট করা হয়েছে।

## ২. শেখার কনটেন্ট ও কুইজ

| ক্ষেত্র             | আগের দুর্বলতা                                                               | সংশোধিত আচরণ                                                                                     |
| ----------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| স্বাস্থ্যবিধির বাংলা | “কাশি হলে কনুই ঢালি” অর্থগতভাবে ভুল                                          | কনুই ভাঁজ করে মুখ ও নাক ঢাকার স্পষ্ট নির্দেশনা; প্রদর্শিত লেখা ও narration একসঙ্গে সংশোধিত [১]            |
| কথ্য বাক্য          | “বৃত্ত। কোনো। কোণ। নেই।” ও দ্বিগুণ বিরামচিহ্নের মতো ভাঙা narration             | স্বাভাবিক বাক্য, কথায় গাণিতিক operator, পরিষ্কার তুলনা এবং বাদ পড়া অর্থের মোট যোগ                     |
| English phonics   | example word শোনাকে আলাদা phoneme শোনার মতো বোঝা যেত; /t/-কে সরাসরি ট্ বলা | example word শুনে বড়দের সঙ্গে প্রথম sound চর্চার ব্যাখ্যা; `/t/` ও উদাহরণ রাখা                         |
| ভাগ               | বাংলা প্রশ্নে equal groups অনুল্লিখিত                                         | “সমান” দল স্পষ্ট করে একটিই যুক্তিসংগত উত্তর                                                           |
| ছড়ার প্রশ্ন         | English stanza-তে kite-এর অবস্থান না থাকলেও sky জিজ্ঞাসা                    | মূল ছড়ায় sky স্পষ্টভাবে যুক্ত                                                                         |
| কার্ডে ফিরে দেখা   | quiz unmount হয়ে আগের ভুল চেষ্টা হারাত                                      | একই খোলা activity-তে card review ও quiz-এর চেষ্টা অক্ষুণ্ণ                                           |
| দ্রুত/পুনরাবৃত্ত input | একাধিক state setter-এর কারণে duplicate point/next-এর ঝুঁকি                  | expected question ID-সহ atomic transition; duplicate answer, stale Next ও repeated Finish উপেক্ষা |
| গল্প পুনরায় পড়া     | প্রশ্ন চলাকালে গল্পে ফেরার সহজ পথ ছিল না                                     | Read & listen / Think & answer; চলতি চেষ্টা রেখে reread; আলাদা replay                             |
| ছবিভিত্তিক প্রশ্ন    | প্রয়োজনীয় clue assistive technology থেকে লুকানো ছিল                         | বাংলা/ইংরেজি picture description, emoji answer-এর নাম এবং প্রশ্নে focus                            |

কনটেন্টের **১০৪টি narration field** সংশোধন হয়েছে, যা **৯১টি পৃথক language/text বাক্য**। এর মধ্যে ৮৮টি card, একটি division prompt এবং একটি English rhyme stanza আছে। সব **৬৩৫টি প্রকাশিত content ID** অপরিবর্তিত রাখা হয়েছে।

ব্রাউজারে একটি নির্দিষ্ট প্রমাণ: English alphabet quiz-এ প্রথম প্রশ্নে ভুল উত্তর, card review, তারপর quiz-এ ফিরে উত্তর শেষ করলে ফল হয়েছে **৩টির মধ্যে ২টি প্রথম চেষ্টায় সঠিক**। আগের ভুলটি card review দিয়ে মুছে যায়নি। এটি unaided recall-এর মাপ নয়; কার্ড বা বড়দের সাহায্য নেওয়া শনাক্ত করা হয় না। অসমাপ্ত quiz route exit বা পূর্ণ reload-এর পরে পুনরুদ্ধার হয় না।

## ৩. খেলার নিয়ম ও ফলাফলের সততা

| সমস্যা                                                     | নতুন আচরণ                                                                                               |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| শুধু interface language বদলালে খেলা শুরু থেকে শুরু হতো          | UI অনুবাদ বদলালেও চলতি round/result থাকে; একই practice-language আবার চাপলে reset হয় না                  |
| সরাসরি game route থেকে lobby-তে ফিরলেও আগের game থেকে যেত | lobby route স্পষ্টভাবে activity selection পরিষ্কার করে                                                    |
| listen বোতাম চাপলেই “শোনা হয়েছে”, এমনকি voice বন্ধ থাকলেও  | matching phrase-এর বাস্তব speaking/fallback status ছাড়া শোনার যোগ্যতা নয়; শব্দ দেখার assisted বিকল্প আলাদা |
| mismatch card এক সেকেন্ডে লুকিয়ে যেত                        | শিশুর “প্রস্তুত” বোতাম পর্যন্ত দুই ছবি দেখা যায়                                                               |
| মেমোরির প্রথম exposure score ভাগ্যের ওপর নির্ভর করত          | participation `correct: 0, total: 0`; accuracy বা “needs practice” শতাংশ নয়                            |
| duplicate matching input/অচেনা drag score বাড়াতে পারত     | atomic matching, source/target validation এবং duplicate event guard                                    |
| “আ_” বা “জ_” একাধিক অর্থপূর্ণ শব্দ হতে পারত                   | প্রতিটি authored blank-এর সঙ্গে অর্থের সূত্র, যেমন আমের জন্য গ্রীষ্মের ফল                                      |
| lobby/result বদলে keyboard focus হারাত                    | সংশ্লিষ্ট heading বা পরবর্তী কার্যকর card-এ focus                                                          |

**ডেটা পরিবর্তনের প্রভাব:** পুরোনো memory completion-ও participation হিসেবে পড়া হয়। Completion ID ও attempts রাখা হয়, কিন্তু memory-র পুরোনো ratio-ভিত্তিক ২/৩-star হিসাব ১ participation star-এ নামতে পারে। এটি ভুল ফলাফলের অর্থ সংশোধন; অন্য পাঠের score মুছে দেওয়ার কাজ নয়।

## ৪. হাতের লেখা ও আঁকার নিরাপত্তা

| সমস্যা                                                            | সংশোধন                                                                                                    |
| ---------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| গ্যালারির ছবি দেরিতে decode হয়ে নতুন আঁকা ঢেকে দিত                  | load intent token, mount/canvas check, edit/reset/navigation-এ obsolete load বাতিল                        |
| দ্বিতীয় touch, pointer capture হারানো বা tool বদলে stroke নষ্ট হতো | একটি primary pointer, stroke শুরুর tool snapshot, cancel/rollback এবং bounded point storage                 |
| দুটি ট্যাব একই gallery item overwrite করতে পারত                    | সর্বশেষ gallery merge, item version check, Web Locks এবং conflict হলে save-as-new                          |
| সপ্তম save-এ সবচেয়ে পুরোনো ছবি নীরবে হারাত                         | সর্বোচ্চ ছয়টি ছবি; full হলে open canvas ও সব saved picture রাখা; explicit deletion বা PNG download          |
| অসমাপ্ত আঁকা রেখে navigation-এ কাজ হারাত                           | native confirmation, keep drawing/discard choice, browser beforeunload guard                              |
| asynchronous save/download নতুন আঁকাকে ভুলভাবে clean বলত            | save-এর সময় artwork identity/revision capture; পরের edit dirty থাকে                                       |
| uppercase K-এর নিচের বাহুর সংযোগ ভুল ছিল                           | vertical stem-এর সঠিক junction থেকে lower arm                                                             |
| event density-নির্ভর tracing ও repeated loop acceptance           | arc-length sampling, finite/bounded input এবং অতিরিক্ত path rejection                                      |
| eraser mask/history/clear-এর state অসামঞ্জস্য                      | explicit SVG mask bounds, কেন্দ্রীয় writing history, clear/undo-তে attempt reset, no-op eraser-এ redo অক্ষুণ্ণ |
| saved ছবি আলাদা করে মুছতে পারা যেত না                             | নির্দিষ্ট ছবির confirmation ও version check-সহ delete                                                       |
| modal focus, tab ও রঙের label দুর্বল ছিল                           | native dialog, keyboard tab navigation, named colours, coarse-pointer target উন্নয়ন                        |

Gallery সব local profile-এর জন্য একই; এটি প্রতিটি শিশুর আলাদা private gallery নয়। Reopened PNG একটি flattened image, আগের প্রতিটি stroke আলাদাভাবে সম্পাদনার দলিল নয়। **৩৬টি guide**—English A–Z এবং 0–9—স্বয়ংক্রিয় stroke check পায়। বাংলা, lowercase English ও বাংলা সংখ্যার sample practice এখনও unscored। Guided writing-এর accepted stroke count-এ retry অন্তর্ভুক্ত থাকে।

অসমাপ্ত আঁকা রেখে browser Back চাপার পরে “এখানেই থাকি” বেছে নিলে আগের history entry আর overwrite হয় না। পরীক্ষায় আঁকা → Back → থেকে যাওয়া → আবার Back → ছেড়ে যাওয়া ক্রমের পরে আগের Games ও Home entry দুটিই পাওয়া গেছে। খুব দ্রুত একসঙ্গে Back/Forward চাপা এবং পুরোনো unindexed history-এর সীমা QA-তে আলাদা লেখা আছে।

## ৫. অডিও, offline ও update

Worker runtime এখন আলাদা readable ফাইলে আছে, যাতে production-এ ব্যবহৃত একই logic পরীক্ষায় চালানো যায়। Network response সফল হলেও cache quota error-এ তা আর playback error হয় না। HTTP 206 partial response cache-এ ঢোকানোর চেষ্টা বন্ধ; সম্পূর্ণ cached MP3 থেকে প্রয়োজনীয় byte range দেওয়া হয়। Cache API-তে 206 response প্রত্যাখ্যানের নিয়মকে এই সংশোধনে বিবেচনা করা হয়েছে [৩]।

Core এবং audio-এর version আলাদা। Audio filename ও bytes থেকে audio version হয়: শুধু UI বদলালে একই audio cache থাকে; clip বদলালে পুরোনো catalogue cache সরিয়ে নতুনটি প্রস্তুত করতে হয়। 0.1.0-এর পুরোনো cache scheme থেকে প্রথম upgrade-এ অডিও আবার সংরক্ষণ লাগতে পারে।

Audio download-এর অগ্রগতি reload-এর পরে cached file গণনা করে ফিরে আসে। সাময়িক fetch failure একবার retry হয়; storage quota/security failure-এর পরে বাকি অসংরক্ষণযোগ্য clip অকারণে download হতে থাকে না। সংরক্ষণের ভুল সংখ্যা দেখিয়ে সম্পূর্ণ ঘোষণা করা হয় না।

প্রথম service-worker install ব্যর্থ হলে শুধু registration সফল হওয়ার ভিত্তিতে “প্রস্তুত” বলা হয় না; installing/waiting/active অবস্থা পর্যবেক্ষণ করে প্রস্তুতি বা error দেখানো হয়। নতুন update ব্যর্থ হলেও আগের কার্যকর worker থাকলে সেটি ব্যবহারযোগ্য থাকে। আটকে থাকা ready promise-এর জন্য audio preparation অনির্দিষ্টকাল অপেক্ষা করে না। এই পরিস্থিতিগুলোর ১২টি lifecycle test আছে।

ব্রাউজারে ১১২৯/১১২৯ অডিও সংরক্ষণ, reload-এর পরে একই সংখ্যা এবং audio অপরিবর্তিত রেখে পরবর্তী core update-এর পরেও একই সংখ্যা দেখা গেছে। Preview server বন্ধ করে cached Home reload, Writing ও Games খোলা এবং একটি সংরক্ষিত বাংলা clip চালানোও সফল হয়েছে। এটি server অনুপলব্ধ থাকার পরীক্ষা; ডিভাইসের সব network সংযোগ বিচ্ছিন্ন করে পরীক্ষা বলা হচ্ছে না।

Speech engine synchronous exception, watchdog/error একসঙ্গে fallback শুরু করা এবং পুরোনো speech end callback-এর status পরিবর্তন সংশোধিত। Catalogue filename directory-এর বাইরে যেতে পারে না। Voice বন্ধ রেখে Listen চাপলে তা স্পষ্টভাবে জানানো হয়। Remote device voice default off থাকে।

**নতুন অডিও inventory:** ১,১২৯টি clip; ১৬৩টি নতুন তৈরি, ৯৩টি পুরোনো অপ্রয়োজনীয় clip বাদ; MP3 মোট ২১,৫২৫,৯১৯ bytes। সাধারণ `npm run build`-এ bundled MP3 ব্যবহার হয়; audio generator আবার চালানো দরকার নেই। এগুলো synthetic fallback, professional human narration নয়; প্রতিটি clip-এর স্বাধীন উচ্চারণ অনুমোদন এখনও বাকি।

## ৬. UI ও accessibility

ছোট পর্দায় header দুই সারিতে সাজানো হয়েছে, search পূর্ণ প্রস্থ পায়, প্রধান control ৪৪px target পায় এবং ক্ষুদ্র explanatory text বড় হয়েছে। ৩২০/৩৯০px home ও ৭৬৮px game viewport-এ horizontal overflow পরীক্ষা করা হয়েছে। মোবাইল drawer-এ background inert, keyboard focus trap, Escape-to-close এবং opener-এ focus ফেরে। কম উচ্চতার screen-এর জন্য drawer scroll করে।

সাদা লেখাসহ প্রধান orange button-এর contrast প্রায় **২.৮৮:১ থেকে ৫.০১:১**; studio primary button-ও ৫.০১:১। Hover ৫.৯৪:১, বিদ্যমান brightness filter-সহ প্রায় ৫.৮৯:১। Hero emphasis pale-green background-এ ৪.৫২:১। এই নির্দিষ্ট pair-গুলো সাধারণ text-এর ৪.৫:১ threshold অতিক্রম করে [২]; এটি পুরো অ্যাপের WCAG certification নয়।

Disabled memory card-এর ছবি আর global opacity-এর কারণে ফিকে হয় না। Gallery keyboard focus ring card-এর clipping-এর ভেতরে থাকে। Modal-এর ভেতরের ফাঁকা padding-এ click করলে আর ভুলভাবে backdrop-close হয় না। Certificate export বাস্তবে নিবন্ধিত বাংলা font load করে এবং দীর্ঘ nickname fit করে।

Gallery delete confirmation বাতিল করলে focus সেই ছবির Delete বোতামে ফেরে; সংরক্ষিত ছবি খুললে My pictures বোতামে ফেরে। React dialog সরিয়ে ফেলার পরে native focus restoration হারিয়ে যাওয়ার সমস্যাটি explicit opener tracking দিয়ে ঠিক করা হয়েছে। ৩৯০×৩৯০ viewport-এ drawer-এর নিচের Settings-এ keyboard দিয়ে পৌঁছানো, scroll হয়ে দৃশ্যমান থাকা এবং Escape দিয়ে বন্ধ হওয়া যাচাই করা হয়েছে।

## ৭. কী সংরক্ষিত, কী সীমাবদ্ধ

| ক্ষেত্র         | এই সংস্করণের অবস্থা                                                                                         |
| ------------- | --------------------------------------------------------------------------------------------------------- |
| বিষয়বস্তু       | ৫০ পাঠ, ৪১০ card, ১৫১ lesson question; ৪ গল্প, ২ ছড়া, ১৮ comprehension question                            |
| খেলা          | ৮টি কার্যকর activity; memory participation আলাদা                                                           |
| local data    | বর্তমান storage key/schema ও content ID বজায়; memory semantics সংশোধিত                                     |
| প্রকাশ         | source ও deployable website ZIP; কোনো public website বা GitHub repository সৃষ্টি হওয়ার দাবি নয়              |
| পরীক্ষা        | চালানো test, browser observation ও সীমা QA-তে পৃথক                                                         |
| বাস্তব device  | physical touch/stylus, Safari/iOS, screen-reader audit ও native install acceptance এখনও সম্পূর্ণ নয়          |
| শিক্ষাগত যাচাই | independent teacher/native-speaker review এবং শিশুর usability study বাকি                                   |
| নিরাপত্তা      | নির্বাচিত input/storage/privacy boundary পরীক্ষা; পূর্ণ penetration test বা legal compliance certification নয় |

পরবর্তী কাজের সবচেয়ে বেশি মূল্য হবে শিক্ষক/ভাষাবিশেষজ্ঞের pronunciation ও পাঠ review, বাস্তব Android/iOS touch/stylus পরীক্ষা এবং সহায়ক প্রযুক্তির ব্যবহারকারীর সঙ্গে পরীক্ষা। বর্তমান প্রকাশে এগুলো সম্পন্ন বলে দেখানো হয়নি।

## উৎস ও পরীক্ষার দলিল

1. [World Health Organization — cough/sneeze protection guidance](https://www.who.int/southeastasia/outbreaks-and-emergencies/covid-19/What-can-we-do-to-keep-safe/protective-measures/protect-ourselves): flexed elbow দিয়ে mouth/nose cover করার নির্দেশনা।
2. [W3C — Understanding Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html): সাধারণ text 4.5:1 এবং বড় text 3:1 threshold; উপরের ratio নিজস্ব CSS color থেকে গণনা।
3. [W3C Service Workers draft — Cache.put and lifecycle](https://www.w3.org/TR/service-workers/): partial-response caching ও worker lifecycle-এর প্রযুক্তিগত ভিত্তি; এটি চলমান draft specification।
4. [বর্তমান QA](QA.md), [গেমের নিয়ম](GAMES.md), [Tracing boundary](TRACING.md), [কনটেন্ট inventory](CURRICULUM.md), [Architecture](ARCHITECTURE.md), [বাংলা deployment guide](DEPLOYMENT_BN.md)।

বাহ্যিক উৎস শেখানোর নির্দিষ্ট দাবি বা platform আচরণ যাচাইয়ে ব্যবহৃত; নিজস্ব code/test/build/browser ফলাফল আলাদা দলিল। কোনো বাহ্যিক সংস্থা এই অ্যাপ অনুমোদন করেছে—এমন দাবি নেই।

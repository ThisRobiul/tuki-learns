# টুকি ০.৩.০ — বাংলা–ইংরেজি শব্দের জগৎ

এই সংস্করণে পরিচিত প্রাণী, শরীরের অংশ ও দৈনন্দিন জিনিস শেখার জন্য আলাদা vocabulary catalogue যোগ করা হয়েছে। নাম মুখস্থ করার পাশাপাশি প্রতিটি entry-তে ছোট একটি তথ্য আছে। বাংলা নাম, English name, বাংলা তথ্য এবং English fact আলাদাভাবে পড়া বা শোনানোর উপযোগী করে লেখা হয়েছে।

## প্রকৃত inventory

`src/content/vocabulary.ts` থেকে গণনা করা inventory:

| ID            | বিভাগ          |   Entry |
| ------------- | -------------- | ------: |
| `animals`     | পশু চিনি        |      ২০ |
| `birds`       | পাখি চিনি      |      ১৬ |
| `aquatic`     | জলের প্রাণী     |      ১২ |
| `insects`     | পোকামাকড়       |      ১০ |
| `body`        | আমার শরীর      |      ২৪ |
| `fruits`      | ফল চিনি        |      ১২ |
| `vegetables`  | সবজি চিনি      |      ১২ |
| `plants`      | ফুল ও গাছ       |      ১০ |
| `vehicles`    | যানবাহন        |      ১২ |
| `objects`     | ঘর ও স্কুল       |      ১৬ |
| `family`      | আমার পরিবার    |      ১০ |
| `professions` | কে কী করেন     |      ১০ |
| **মোট**       | **১২টি বিভাগ** | **১৬৪** |

এগুলো আগের ৫০টি lesson-এর ৪১০টি card-এর বাইরে **১৬৪টি vocabulary entry**। এটি ১,৫০০টি card বা পূর্ণ ৩–৯ বছরের school syllabus হওয়ার দাবি নয়। আগের lesson/card/question/story ID পরিবর্তন করা হয়নি।

প্রতিটি entry-র দুই ভাষায় একটি নাম ও একটি তথ্য আছে। `vocabularyAudioPhrases()` থেকে **৬৫৬টি পৃথক language/text pair** পাওয়া যায়: বাংলা ৩২৮ ও English ৩২৮। এটি narration-এর জন্য প্রয়োজনীয় transcript-এর সংখ্যা; সবগুলোর অডিও তৈরি, অনুমোদিত বা স্বাভাবিক উচ্চারণে যাচাই করা হয়েছে—এমন প্রমাণ নয়। প্রকৃত audio coverage ও voice review-এর অবস্থা release QA-তে আলাদা রাখতে হবে।

## শেখানোর সিদ্ধান্ত

- **অর্থের মিল:** English name-কে জোর করে বাংলা হরফে উচ্চারণ লিখে দেওয়া হয়নি। বাংলা ও English নিজস্ব বানানে আছে।
- **ছোট বাক্য:** প্রতিটি তথ্যে একটি মূল ধারণা রাখা হয়েছে। শিশুকে একই সঙ্গে বহু শর্ত বা বড় অনুচ্ছেদ মুখস্থ করতে হয় না।
- **অযথা সর্বজনীন দাবি নয়:** সব পেঁচা রাতে চলে, সব টিয়া সবুজ, সব সিংহের কেশর আছে—এ ধরনের ভুল সাধারণীকরণ এড়াতে উপযুক্ত জায়গায় “অনেক” ব্যবহার করা হয়েছে।
- **শ্রেণি আলাদা:** জলজ প্রাণী মানেই মাছ নয়। ডলফিনকে স্তন্যপায়ী বলা হয়েছে; অক্টোপাসের আটটি বাহু বলা হয়েছে। পোকামাকড়ের তালিকায় মাকড়সা, কেঁচো বা বিচ্ছু রাখা হয়নি।
- **রান্না ও উদ্ভিদবিদ্যা:** টমেটোকে “রান্নায় সবজি হিসেবে ব্যবহার হয়” বলা হয়েছে; উদ্ভিদবিদ্যার fruit ধারণার সঙ্গে বিরোধ তৈরি করা হয়নি।
- **শরীরের স্পষ্ট নাম:** Arm = বাহু, Hand = হাত, Leg = পা, Foot = পায়ের পাতা। Ankle = গোড়ালির গিঁট; heel-এর সঙ্গে মিশিয়ে দেওয়া হয়নি। Tooth-এর name একবচন, তার fact-এ সাধারণভাবে teeth-এর কাজ ব্যাখ্যা করা হয়েছে।
- **পরিবারের শব্দ:** দাদা/দাদি ও নানা/নানির English নাম যথাক্রমে paternal/maternal grandfather/grandmother; একই English option দিয়ে matching-এ অস্পষ্টতা তৈরি করা হয়নি। সম্পর্কের সম্বোধনে আঞ্চলিক ও পারিবারিক ভিন্নতা থাকে; এই তালিকা সব পরিবারের কাঠামোর বিবরণ নয়।
- **Level:** সহজতা বোঝাতে ১/২/৩ hint আছে; যথাক্রমে ৯৯/৫৮/৭টি entry। এগুলো কোনো বয়স বা সক্ষমতার পরীক্ষা নয়। বড়দের সাহায্যে অন্য স্তরের শব্দও পরিচয় করানো যায়।

## Body Explorer contract

২৪টি target স্থির রাখা হয়েছে:

`head`, `hair`, `eye`, `ear`, `nose`, `mouth`, `teeth`, `tongue`, `neck`, `shoulder`, `arm`, `elbow`, `wrist`, `hand`, `finger`, `chest`, `belly`, `back`, `waist`, `leg`, `knee`, `ankle`, `foot`, `toe`।

Diagram-এ front view দিয়ে back, teeth বা tongue ভুল জায়গায় দেখানো যাবে না। প্রয়োজন হলে rear view বা মুখের detail ব্যবহার করতে হবে, অথবা স্পষ্ট text selection রাখতে হবে। এটি বাইরের শরীরের পরিচিত অংশের vocabulary; পূর্ণ anatomy lesson, স্বাস্থ্যনির্দেশনা বা medical assessment নয়।

## ছবি ও quiz-এর সীমা

Data-র `emoji` মূলত বন্ধুত্বপূর্ণ cue। কয়েকটি অপ্রচলিত পাখি, মাছ, ফল ও জিনিসের জন্য একই সাধারণ emoji আছে। এগুলোকে সঠিক species photograph বা scientific illustration বলা যাবে না। একই generic icon দিয়ে একাধিক picture-only answer তৈরি করলে প্রশ্নের একটিমাত্র নির্ভরযোগ্য উত্তর থাকবে না। তাই এই data দিয়ে bilingual text matching করা যায়; ছবি দেখে species শনাক্ত করার quiz-এর জন্য স্বতন্ত্র ও যথাযথ artwork দরকার।

যে card-এর ছবি generic, সেখানে নাম ও তথ্যই শেখার নির্ভরযোগ্য অংশ। শুধু pictogram দেখে জবা/জুঁই, ইলিশ/রুই বা বিভিন্ন পাখি আলাদা করা শিখেছে—এমন দাবি করা যাবে না।

## নির্বাচিত তথ্য যাচাইয়ের উৎস

নিচের উৎসগুলো নির্দিষ্ট ধারণা যাচাইয়ে ব্যবহৃত হয়েছে। লেখা নতুন করে সংক্ষিপ্তভাবে রচিত; কোনো উৎসের ছবি, অডিও বা দীর্ঘ লেখা dataset-এ কপি করা হয়নি। এসব প্রতিষ্ঠান টুকি অনুমোদন করেছে বলে বোঝায় না।

| ধারণা                                            | প্রাথমিক/প্রাতিষ্ঠানিক উৎস                                                                                                     |
| ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| হাতির শুঁড় দিয়ে খাবার তোলা                         | [Smithsonian National Zoo — Asian elephant](https://www.nationalzoo.si.edu/animals/asian-elephant)                          |
| বাঘের কালো ডোরা                                  | [Smithsonian National Zoo — Tiger](https://nationalzoo.si.edu/animals/tiger)                                                |
| ডলফিন স্তন্যপায়ী ও বাতাসে শ্বাস নেয়; তিমিও স্তন্যপায়ী | [NOAA National Ocean Service — Are dolphins fish?](https://oceanservice.noaa.gov/facts/dolphin.html)                        |
| হাঙরের ফুলকা                                      | [American Museum of Natural History — All About Sharks](https://www.amnh.org/explore/ology/marine-biology/all-about-sharks) |
| মাছরাঙার মাছ ধরা                                 | [RSPB — Kingfisher](https://www.rspb.org.uk/birds-and-wildlife/kingfisher)                                                  |
| আবাবিলের উড়তে উড়তে পোকা ধরা                      | [RSPB — Swallow](https://www.rspb.org.uk/birds-and-wildlife/swallow/)                                                       |
| শরীরের অংশ ও joint-এর ধারণা                      | [Nemours KidsHealth — Body Parts Glossary](https://kidshealth.org/en/parents/body-parts-glossary.html)                      |
| জিহ্বার স্বাদ ও কথা বলায় ভূমিকা                     | [Nemours KidsHealth — Your Tongue](https://kidshealth.org/en/kids/tongue.html)                                              |

নাম ও ছোট বাক্যগুলো development review পেয়েছে; স্বতন্ত্র বাংলাদেশি প্রাথমিক শিক্ষক বা native-speaker pronunciation signoff এখনও আলাদা acceptance কাজ। Audio synthesis সফল হওয়াকে সেই review-এর বিকল্প হিসেবে ধরা যাবে না।

## Data verification

`src/content/vocabulary.test.ts` পরীক্ষা করে:

1. প্রকৃত category/entry সংখ্যা, unique stable ID এবং সঠিক category membership।
2. দুই ভাষায় নাম ও সংক্ষিপ্ত তথ্য, বৈধ level এবং ভাষার script আলাদা থাকা।
3. একই category-তে duplicate বাংলা বা English name না থাকা।
4. Body Explorer-এর ২৪টি target ঠিক একবার থাকা।
5. UI-তে ব্যবহারের জন্য প্রত্যেক exact name/fact audio phrase একবার করে export হওয়া।
6. নির্দিষ্ট fish/mammal ও insect classification regression।
7. Unknown category ও returned collection-এর আচরণ।

এগুলো content-contract পরীক্ষা। Browser interaction, artwork accuracy এবং কণ্ঠস্বরের মান আলাদাভাবে পরীক্ষা করতে হবে।

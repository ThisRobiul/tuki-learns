# Professional project description

These drafts describe the prepared 0.2.0 implementation, revised after auditing the initial 0.1.0 source. The [audit](AUDIT-0.2.0.md) describes changes and [QA](QA.md) records actual checks. Add actual repository/deployment links only after those resources exist and have been checked. Do not present the proposed `ThisRobiul/tuki-learns` path or an expected Pages URL as already published.

## LinkedIn post — English

I’ve prepared version **0.2.0 of Tuki (টুকি)**, a Bangla-first learning web app for children aged 3–9, after a content and implementation audit of the initial source release.

The project brings letters, words, numbers, everyday knowledge and creative practice into one simple experience, with English navigation and three starting learning levels.

This release includes 50 lessons, eight educational games, four original stories, two original rhymes, a writing board, a drawing and colouring studio, and local parent controls. It runs as a static React application without a required application backend or paid runtime API.

The engineering work focuses on meaningful game rules, stable progress records, accessible alternatives to drag interactions, offline caching, speech fallbacks and local backup/restore. This revision corrects learning text and narration, preserves quiz attempts while a child reviews cards or rereads, treats memory-game completion as participation, and improves drawing-save and offline-update behaviour.

For handwriting, uppercase English letters and English digits have ordered path, direction and coverage checks. Bengali and lowercase English currently use visual-sample practice. I have kept that distinction visible rather than describing every character as automatically validated.

The stack is React, TypeScript, Vite, SVG/Canvas, Web Speech/Web Audio and a service worker. Original content and artwork have separate reuse terms from the MIT-licensed application code and third-party fonts/icons.

This is a functional supplementary learning release. Its 1,129 fallback audio clips are synthetic; independent pronunciation review remains outstanding. Further work includes teacher-reviewed Bengali stroke paths, reviewed recordings, richer reading sequences and testing with children and caregivers. The project is not presented as a complete school curriculum or a certified learning assessment. Desktop and constrained browser viewport observations are documented separately from physical-device acceptance.

I’d welcome specific feedback from early-years teachers, Bengali language educators, accessibility specialists and developers—especially on what would make the next release more useful in real homes and classrooms.

**Repository:** add your verified public repository link.
**Try it:** add your verified live application link, or omit this line until deployed.

#EdTech #OpenSource #WebDevelopment

## LinkedIn post — বাংলা

শিশুদের বাংলা ও ইংরেজি শেখা, সংখ্যা নিয়ে খেলা এবং নিজের মতো আঁকার জন্য **টুকি (Tuki) ০.২.০** তৈরি করেছি। প্রথম সোর্স সংস্করণের কনটেন্ট ও implementation অডিট করে এই সংস্করণে নির্দিষ্ট সংশোধন আনা হয়েছে।

৩–৯ বছর বয়সীদের জন্য তিনটি শুরু করার স্তর রাখা হয়েছে। এই সংস্করণে আছে ৫০টি পাঠ, ৮টি শিক্ষামূলক গেম, ৪টি মৌলিক গল্প, ২টি মৌলিক ছড়া, লেখার অনুশীলন, আঁকা ও রং করার স্টুডিও এবং অভিভাবকের জন্য অগ্রগতি দেখার ব্যবস্থা।

React, TypeScript ও Vite দিয়ে তৈরি অ্যাপটি চালাতে আলাদা application backend বা paid runtime API দরকার হয় না। অগ্রগতি নিজের browser-এ থাকে; প্রয়োজনীয় assets ও audio সংরক্ষণ হলে offline অনুশীলনও করা যায়।

এই প্রজেক্টে বিশেষভাবে কাজ করেছি reusable game rules, বাংলা typography, local progress/backup, audio fallback এবং writing-stroke geometry নিয়ে। এই সংশোধনে বাংলা পাঠ ও narration ঠিক করা হয়েছে, কার্ড বা গল্প আবার দেখলেও quiz-এর আগের চেষ্টা ধরে রাখা হয়েছে, memory game-কে unscored participation হিসেবে দেখানো হয়েছে এবং ছবি সংরক্ষণ ও offline update-এর আচরণ উন্নত করা হয়েছে।

ইংরেজি বড় হাতের অক্ষর ও English digit-এর দাগের ক্রম, দিক ও coverage যাচাই হয়। বাংলা ও ছোট হাতের ইংরেজি অক্ষরে নমুনা দেখে unscored অনুশীলন রয়েছে। একই browser-এর সব প্রোফাইল একটি local gallery ব্যবহার করে; এটি cloud sync বা আলাদা private gallery নয়।

এটি একটি কার্যকর সহায়ক শেখার অ্যাপ। এতে ১,১২৯টি synthetic fallback audio clip আছে; এগুলো শিক্ষক দিয়ে উচ্চারণ অনুমোদিত recording নয়। পরবর্তী কাজের মধ্যে রয়েছে স্বাধীন শিক্ষক ও উচ্চারণ পর্যালোচনা, বাংলা stroke guide এবং বাস্তব শিশু-অভিভাবকের ব্যবহার থেকে উন্নতি করা। Desktop ও সীমিত browser viewport-এ দেখা ফলকে বাস্তব মোবাইল, touch বা stylus certification বলা হচ্ছে না।

শিক্ষক, অভিভাবক, accessibility specialist এবং ডেভেলপারদের নির্দিষ্ট মতামত পেলে ভালো লাগবে—কোন অংশটি বাস্তবে বেশি কাজে লাগবে এবং কোথায় আরও সহজ করা দরকার।

**GitHub:** যাচাই করা public repository link বসান।
**ব্যবহার করুন:** সফল live deployment link বসান; সাইট প্রকাশ না হলে এই লাইন বাদ দিন।

#EdTech #OpenSource #BanglaLearning

## Portfolio project description

**Tuki / টুকি — Bilingual early-learning PWA**

Designed and implemented an original browser-local learning application with a typed content library, reusable educational-game engines, guided writing geometry, a Canvas drawing studio and a parent-facing progress dashboard. Version 0.2.0 contains 50 lessons and eight games, with original bilingual stories/rhymes and three starting age bands, and incorporates documented corrections from auditing the 0.1.0 source.

The application uses React, TypeScript and Vite, with separate audio, persistence and service-worker modules. It supports local profiles, validated backup import/export, production offline caching and prerecorded synthetic narration fallback without requiring an application backend.

Testing focuses on content integrity, mathematical correctness, stable completion semantics, local-data handling and stroke/game helpers; actual executed checks and browser coverage are documented in QA. Desktop and constrained browser viewport observations do not establish physical-device compatibility. Feature boundaries include sample-based Bengali handwriting, a shared local artwork gallery, unscored memory participation and the need for independent pronunciation review.

## Suggested GitHub description

Bangla-first kids learning PWA with 50 lessons, 8 games, writing and art studios, offline support and local parent controls. React + TypeScript.

## Suggested topics

`education`, `edtech`, `bangla`, `bengali`, `kids-learning`, `react`, `typescript`, `vite`, `pwa`, `offline-first`, `canvas`, `accessibility`

## Publishing note

The source was prepared with AI-assisted development and original content production. Review the project personally and demonstrate the implementation you can explain. Use the actual QA results when discussing tests; do not claim professional teaching review, broad real-device testing or legal certification that has not occurred.

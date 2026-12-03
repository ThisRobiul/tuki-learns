# Google AI Studio: বাংলা কণ্ঠের নমুনা যাচাই

**৩ ডিসেম্বর ২০২৬: Google AI Studio-তে তৈরি ৩১ সেকেন্ডের নমুনা শুনে ব্যবহারকারী কণ্ঠটি পছন্দ করেছেন।** তাঁর মন্তব্য: “উচ্চারণ সুন্দর - ভালো লেগেছে এই রকম ভয়েস রাখতে পারো”। তাই এই নমুনার **Fola** কণ্ঠ ও বলার ধরন পরবর্তী অডিও তৈরির পছন্দ হিসেবে রাখা হচ্ছে। এই অনুমোদন শুধু শোনা নমুনাটির জন্য; পুরো পাঠের অডিও তৈরি, সংগ্রহ ও অ্যাপে সংযোজন এখনও বাকি।

## ব্যবহৃত কণ্ঠ ও model

- AI Studio-তে দেখা model: **Gemini 3.8 Flash TTS**, identifier `gemini-3.8-flash-tts`।
- Voice: **Fola**; UI-তে বর্ণনা ছিল “Clear and friendly., Medium pitch”। Read-only voices-list যাচাইয়ে API identifier **`en-us-fola`** পাওয়া গেছে; কোনো audio-generation API request করা হয়নি।
- Player-এ সময়: **৩১ সেকেন্ড**। মূল ফাইল সংগ্রহের পরে decoded duration ও SHA-256 লেখা হবে।
- UI-তে **No API key selected** দেখালেও নমুনা তৈরি ও playback সফল হয়েছে। এতে পরবর্তী bulk API generation-এর access বা quota নিশ্চিত হয় না।

**এখন ব্যবহারকারী নিজেই Google AI Studio-তে বাকি অডিও তৈরি করবেন।** দেওয়া পূর্ণ text pack-এ **১,৭৭৯টি পাঠ্য—৯০৫ বাংলা ও ৮৭৪ ইংরেজি** আছে। প্রতিটির আলাদা ID-সহ prompt এবং চাইলে সর্বোচ্চ ১০টি পাঠ্য একসঙ্গে নেওয়ার **১৭৯টি batch—৯১ বাংলা ও ৮৮ ইংরেজি** দেওয়া হয়েছে। বর্ণ, ফাঁকা ঘর ও গণিতের চিহ্ন ঠিকভাবে পড়ার জন্য **৪৬টি spoken form** পর্যালোচনা করা হয়েছে; অ্যাপের মূল key বা দৃশ্যমান পাঠ্য বদলায়নি।

ব্যবহারকারী pack-এ দেওয়া ID ও filename অনুযায়ী WAV ফাইল ফিরিয়ে দেবেন। Batch ব্যবহার করলে অ্যাপে বসানোর আগে পাঠ্য অনুযায়ী অডিও ভাগ ও যাচাই করতে হবে। বিস্তারিত [অডিও ফেরত দেওয়ার নির্দেশনা](MANUAL_AUDIO_DELIVERY_BN.md)-তে দেখুন। এখনও কোনো Google audio `public/audio`-তে বসানো হয়নি; সব অডিও তৈরি, সংগ্রহ ও পরীক্ষা বাকি।

## বলার ধরন — হুবহু ব্যবহৃত Style instructions

নিচের অংশটি বলার ধরন নির্ধারণের ঘরে দেওয়া হয়েছিল; এটি উচ্চারণের পাঠ্য নয়।

```text
Speak in natural Bangladeshi Bengali (bn-BD), like a warm, patient adult teacher. Use clear, accurate standard Bengali pronunciation and a gentle conversational rhythm. Say each isolated word clearly with a short pause; read sentences with natural intonation. Use a normal, unforced human tone. Do not sing, exaggerate, spell out letters, or add any words.
```

## হুবহু ব্যবহৃত বাংলা পাঠ্য — Transcript

```text
এসো বন্ধু! আজ আমরা পশু, পাখি আর শরীরের কয়েকটি অঙ্গ চিনব। গরু। হাঁস। দোয়েল। কাঠবিড়ালি। চোখ। কান। হাত। কবজি। চোখ দিয়ে আমরা দেখি। কান দিয়ে আমরা শুনি। দোয়েল আমাদের জাতীয় পাখি। এবার তুমি বলো, তোমার প্রিয় পাখির নাম কী?
```

বাংলাদেশের বাংলা উচ্চারণ, স্বাভাবিক ছন্দ ও ছোট বিরতি এখানে নির্দেশনা হিসেবে দেওয়া হয়েছে। ব্যবহারকারী নমুনাটি শুনে পছন্দ করেছেন; এটি পুরো শব্দভান্ডার, ইংরেজি উচ্চারণ বা শিক্ষকের স্বাধীন যাচাইয়ের প্রমাণ নয়। কণ্ঠটি AI দিয়ে তৈরি, মানুষের studio recording নয়।

## পরবর্তী অডিওতে যা যাচাই করতে হবে

**গরু, হাঁস, দোয়েল, কাঠবিড়ালি, চোখ, কান, হাত ও কবজি**—নমুনায় থাকা শব্দগুলোর পাশাপাশি বর্ণের নাম, কারচিহ্ন, যুক্তবর্ণ, নতুন শব্দ ও মিশ্র বাংলা–ইংরেজি প্রশ্ন আলাদাভাবে যাচাই করতে হবে। প্রতিটি ফাইলে সঠিক পাঠ্য, স্বাভাবিক বিরতি, সম্পূর্ণ শেষাংশ এবং বাড়তি বা বাদ পড়া শব্দ আছে কি না দেখব। পূর্ণ catalogue-এর coverage, decoding, playback ও offline পরীক্ষা শেষ হওয়ার আগে পুরো অডিও আপডেটকে সম্পন্ন বলা যাবে না।

API key চ্যাটে বা repository-তে দেবেন না। শিশুদের অ্যাপের ভেতর থেকে voice API ডাকার পরিকল্পনা নেই; গ্রহণযোগ্য অডিও ফাইল সংগ্রহ করে অ্যাপের নিজস্ব সম্পদ হিসেবে রাখা হবে। মূল ফাইল, hash, model/voice, নির্দেশনা ও পাঠ্য সংরক্ষণ করতে হবে।

বর্তমান সিদ্ধান্ত ও সীমা: [VOICE_STATUS.md](VOICE_STATUS.md)। Google-এর [সরকারি speech-generation নির্দেশিকা](https://ai.google.dev/gemini-api/docs/speech-generation) পরবর্তী generation-এর API ও কণ্ঠের নিয়ন্ত্রণ সম্পর্কে তথ্য দেয়।

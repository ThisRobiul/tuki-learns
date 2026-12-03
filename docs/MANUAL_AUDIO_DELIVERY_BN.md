# Google কণ্ঠের অডিও তৈরি ও ফেরত দেওয়া

৩ ডিসেম্বর ২০২৬: ব্যবহারকারী Google AI Studio-তে তৈরি ৩১ সেকেন্ডের **Fola** নমুনা শুনে অনুমোদন দিয়েছেন। তিনি সম্পূর্ণ টেক্সট তালিকা থেকে নিজে অডিও তৈরি করে পাঠাবেন। পুরো অডিও প্যাক এখনো অ্যাপে যুক্ত হয়নি।

## টেক্সট প্যাকের পরিধি

বর্তমান অডিও তালিকায় **১,৭৭৯টি অডিও-আইটেম** আছে: বাংলা ৯০৫টি এবং ইংরেজি ৮৭৪টি। এতে বর্তমান পাঠ, কার্ড, প্রশ্ন, গল্প-ছড়া, খেলা, লেখার ও আঁকার নির্দেশনা, ১৬৪টি নতুন দ্বিভাষিক vocabulary entry এবং প্রয়োজনীয় প্রতিক্রিয়া অন্তর্ভুক্ত। সংখ্যাটি অডিও-আইটেমের; পাঠের সংখ্যা নয়।

৪৬টি চিহ্ন, অঙ্ক ও ফাঁকা ঘরের প্রশ্ন মুখে বলার উপযোগী করা হয়েছে। `scripts/reviewed-spoken-overrides.json`-এ আসল lookup key ও সংশোধিত spoken text-এর মিল আছে। দৃশ্যমান প্রশ্ন ও উত্তর অপরিবর্তিত।

## অডিও তৈরির সেটিংস

- Google AI Studio: <https://aistudio.google.com/generate-speech>
- Model: **Gemini 3.8 Flash TTS**
- Voice: **Fola**; যাচাই করা API পরিচয় `en-us-fola`।
- Style: টেক্সট প্যাকের `STYLE-BN.txt` বা `STYLE-EN.txt` আলাদা Style ঘরে দিন।
- Speech block text: শুধু সংশ্লিষ্ট individual বা batch TXT-এর লেখা দিন।

বাংলা Style আপনার অনুমোদিত নমুনার একই নির্দেশনা। ইংরেজির নমুনাও শোনার পরীক্ষা দরকার।

## নির্ভরযোগ্য পদ্ধতি: একটি আইডি, একটি WAV

`individual/bn/BN-0001.txt` থেকে তৈরি অডিওর নাম হবে `BN-0001.wav`; ইংরেজির জন্য একইভাবে `EN-0001.wav`। আইডি, ফাইলের নাম বা নির্দেশনা কণ্ঠে পড়বেন না। এই TXT ফাইলগুলোতে শুধু পড়ার লেখা রয়েছে।

মূল WAV ডাউনলোড করে একই নাম বজায় রাখুন। গতি বা পিচ সম্পাদনা না করে আসল রেকর্ডিং পাঠান। অনেকগুলো হলে ZIP করে পাঠানো যায়।

## ঐচ্ছিক পদ্ধতি: দশটি করে ব্যাচ

বাংলা ৯১টি ও ইংরেজি ৮৮টি—মোট ১৭৯টি batch TXT আছে। প্রতি ব্যাচে সর্বোচ্চ ১০টি আইটেম, মাঝখানে `<long pause>` নির্দেশনা। যেমন `BN-BATCH-001.txt` থেকে `BN-BATCH-001.wav`।

প্রথমে একটি বাংলা ও একটি ইংরেজি ব্যাচ পাঠান। সেগুলো সঠিক স্থানে কাটা ও অ্যাপের মূল লেখার সঙ্গে মেলানো যাচাই হওয়ার পরে বাকিগুলো একইভাবে তৈরি করুন। Google TTS-এর বর্তমান প্রকাশিত output schema প্রতি আইটেমের সময়চিহ্ন দেয় না; বিরতির ট্যাগ নিজে থেকে নিখুঁত বিভাজনের প্রমাণ নয়।

`individual` ও `batches` একই অডিও-আইটেমের বিকল্প উপস্থাপনা। দুটি পদ্ধতিতে একই আইটেম আবার তৈরি করার প্রয়োজন নেই।

## ফেরত পাওয়া অডিওর যাচাই

`manifest.json` প্রত্যাশিত WAV ফাইলের সঙ্গে original key, original text, spoken text, batch position ও transcript hash মিলিয়ে রাখে। আমদানির আগে ফাইলের পরিচয়, decoding, কাটা শুরু বা শেষ, পর্যাপ্ত বিরতি, শব্দের মাত্রা এবং প্রাসঙ্গিক উচ্চারণ পরীক্ষা করতে হবে। ব্যাচ হলে অতিরিক্ত বিভাজন ও শোনার যাচাই প্রয়োজন।

সম্পূর্ণ অডিও তালিকা মেলার পরে static audio assets প্যাক করে অ্যাপের বোতাম, ধীর গতি, পুনরায় চালানো, offline playback ও cache update পরীক্ষা করে release করা হবে।

## টেক্সট প্যাক পুনরায় তৈরি

Repository root থেকে চালান:

```bash
node scripts/export-audio-catalogue.mjs /tmp/tuki-catalogue.json
python scripts/export-manual-audio-pack.py \
  --catalogue /tmp/tuki-catalogue.json \
  --overrides scripts/reviewed-spoken-overrides.json \
  --output /tmp/tuki-manual-audio-pack
```

আউটপুটের জন্য নতুন ফোল্ডার প্রয়োজন। v0.3.0-এর ID-গুলো catalogue order অনুসরণ করে স্থির করা হয়েছে; অডিও ফেরত আসার আগে এই ক্রম বদলাবেন না। ব্যবহারকারীর দেওয়া একই প্যাকের manifest দিয়ে তার ফাইল মেলান।

Google-এর প্রাথমিক নির্দেশনা: [speech style, pause tags এবং audio format](https://aistudio.google.com/docs/speech-generation)। স্বয়ংক্রিয় API তৈরির প্রস্তুতি: [Google audio generator](GOOGLE_AUDIO_GENERATION.md)।

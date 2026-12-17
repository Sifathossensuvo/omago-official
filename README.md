# Kenakata – সম্পূর্ণ ই-কমার্স স্টোর (MERN)

কাস্টমার স্টোর + অ্যাডমিন প্যানেল + বিজ্ঞাপন ম্যানেজমেন্ট। প্রতিটি পণ্যে আলাদা Buy Now লিংক, যা অ্যাডমিন বসায়।

## ফোল্ডার
- `server/` ব্যাকএন্ড (Express + MongoDB)
- `client/` ফ্রন্টএন্ড (React + Vite + Tailwind)

## ধাপ ১: MongoDB Atlas (ফ্রি)
1. mongodb.com/atlas এ অ্যাকাউন্ট খুলে একটি Free Cluster বানান।
2. Database Access থেকে ইউজার বানান, Network Access এ `0.0.0.0/0` অ্যালাউ করুন।
3. Connect > Drivers থেকে কানেকশন স্ট্রিং কপি করুন।

## ধাপ ২: লোকালে চালানো
```bash
cd server
cp .env.example .env      # ফাইলটা খুলে MONGO_URI, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD বসান
npm install
npm run seed              # ডেমো পণ্য যোগ হবে (ঐচ্ছিক)
npm start
```
নতুন টার্মিনালে:
```bash
cd client
cp .env.example .env      # VITE_API_URL=http://localhost:5000
npm install
npm run dev
```
স্টোর: http://localhost:5173  |  অ্যাডমিন: http://localhost:5173/admin

প্রথমবার সার্ভার চালু হলে `.env` এর ADMIN_EMAIL / ADMIN_PASSWORD দিয়ে অ্যাডমিন অ্যাকাউন্ট নিজে তৈরি হয়। লগইনের পর Settings > Password থেকে পাসওয়ার্ড বদলে নিন।

## ধাপ ৩: অনলাইনে দেওয়া (ফ্রি)
**ব্যাকএন্ড (Render):** New > Web Service > GitHub রিপো > Root Directory: `server` > Build: `npm install` > Start: `npm start`। Environment এ `.env` এর সব ভ্যালু দিন। `CLIENT_URL` এ আপনার Vercel লিংক দিন।

**ফ্রন্টএন্ড (Vercel):** New Project > Root Directory: `client` > Framework: Vite। Environment এ `VITE_API_URL` = আপনার Render লিংক (শেষে `/` ছাড়া)। `vercel.json` আগে থেকেই আছে, তাই পেজ রিফ্রেশে ৪০৪ আসবে না।

## পণ্য ও বিজ্ঞাপন
- অ্যাডমিন > Products > Add product: নাম, দাম, ছবির লিংক ও Buy Now লিংক দিন।
- অ্যাডমিন > Settings & Ads > Ads: Adsterra থেকে পাওয়া ব্যানার কোড জায়গা অনুযায়ী পেস্ট করুন। প্রতিটি জায়গার উচ্চতা ঠিক করা থাকে, তাই বিজ্ঞাপন লোড হলে পেজ লাফায় না।
- নিজের বিজ্ঞাপনে নিজে ক্লিক করবেন না, ফেক ট্রাফিক আনবেন না। এতে অ্যাকাউন্ট ব্যান হয়।

## জানা দরকার
- ছবি আপলোড নয়, ছবির লিংক বসাতে হয় (Render এর ফ্রি ডিস্কে আপলোড করা ফাইল থাকে না)। ImgBB বা Cloudinary তে ছবি তুলে লিংক নিন।
- ফুটারে একটি ছোট পার্টনার নোটিশ আছে। অ্যাফিলিয়েট প্রোগ্রামগুলোর নিয়ম মেনে এটি রাখা জরুরি।
- Render এর ফ্রি প্ল্যানে ১৫ মিনিট কেউ না ঢুকলে সার্ভার ঘুমিয়ে যায়, প্রথম রিকোয়েস্ট ৩০-৫০ সেকেন্ড দেরি হতে পারে।

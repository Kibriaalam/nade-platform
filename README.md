# NADE Platform — National Agri Digital Ecosystem

একটি Bengali-language কৃষি প্ল্যাটফর্ম: ফসল বাজার, শ্রমিক বাজার, পরিবহন, ডিলার,
অর্থায়ন/ওয়ালেট, আবহাওয়া, এবং Claude AI-চালিত পরামর্শ ও রোগ নির্ণয়।

এই ফোল্ডারে দুটো অংশ আছে:

```
nade-platform/
├── server/    ← Node.js + Express + SQLite backend (real API, database, auth)
└── public/    ← Frontend (single-file React app, served by the backend)
```

---

## ১. দ্রুত শুরু করুন (লোকাল মেশিনে)

```bash
cd server
npm install
cp .env.example .env
# .env ফাইল খুলে ANTHROPIC_API_KEY ও JWT_SECRET বসান (নিচে দেখুন)
npm start
```

এরপর ব্রাউজারে `http://localhost:4000` খুলুন। প্রথমবার চালানোর সময় ডাটাবেস
স্বয়ংক্রিয়ভাবে তৈরি ও demo data দিয়ে seed হবে।

**ডেমো লগইন:** ফোন `01711000000`, পাসওয়ার্ড `password123`

---

## ২. `.env` ফাইলে যা বসাতে হবে

| চলক | বিবরণ |
|---|---|
| `ANTHROPIC_API_KEY` | Claude API key — [console.anthropic.com](https://console.anthropic.com) থেকে নিন। এটা ছাড়া AI চ্যাট/রোগ নির্ণয়/লাভ হিসাব কাজ করবে না, কিন্তু বাকি সব ফিচার (ফসল, শ্রমিক, পরিবহন ইত্যাদি) স্বাভাবিকভাবে কাজ করবে। |
| `JWT_SECRET` | Production-এ অবশ্যই বদলান: `openssl rand -hex 32` দিয়ে একটা random string বানান। |
| `PORT` | সার্ভার কোন পোর্টে চলবে (ডিফল্ট 4000)। |
| `CORS_ORIGIN` | Production-এ `*` না রেখে আপনার আসল ডোমেইন বসান (যেমন `https://nade.example.com`)। |

**API key কখনো frontend কোডে বা git-এ commit করবেন না।** এই আর্কিটেকচারে key
শুধু backend-এ (`server/.env`) থাকে — frontend backend-কেই কল করে, Anthropic-কে
সরাসরি না। এটা ইচ্ছাকৃত এবং জরুরি security সিদ্ধান্ত।

---

## ৩. আসলে কী কাজ করে vs এখনো কী mock/placeholder

**সত্যিকারের, কাজ করা অংশ:**
- ✅ SQLite ডাটাবেসে persistent data (ফসল, বিড, শ্রমিক, চাকরি, পরিবহন বুকিং, ডিলার অর্ডার, লেনদেন)
- ✅ JWT-ভিত্তিক signup/login/session (bcrypt দিয়ে password hash)
- ✅ Claude AI backend proxy — চ্যাট, ছবি দিয়ে রোগ নির্ণয়, লক্ষণ দিয়ে রোগ নির্ণয়, লাভ হিসাব, আবহাওয়া পরামর্শ (আপনার নিজের API key দিয়ে)
- ✅ Rate limiting (বিশেষ করে AI endpoint-এ, যাতে খরচ নিয়ন্ত্রণে থাকে)
- ✅ Input validation ও centralized error handling

**এখনো mock/placeholder — সত্যিকারের integration আপনাকে নিজে বসাতে হবে:**
- ⚠️ **bKash/Nagad/Rocket পেমেন্ট** — শুধু wallet ledger-এ entry হয়, আসল টাকা move হয় না। সত্যিকারের করতে হলে সংশ্লিষ্ট merchant API-এর সাথে ব্যবসায়িক চুক্তি ও integration লাগবে।
- ⚠️ **NID/KYC verification** — `kyc_status` একটা field মাত্র, সরকারি NID যাচাই API-এর সাথে যুক্ত না। এটা সরকারের সাথে access agreement লাগবে।
- ⚠️ **Escrow** — শুধু ধারণাগতভাবে (label হিসেবে) দেখানো, আসল fund-holding ব্যবস্থা (regulated) না।
- ⚠️ **আবহাওয়া পূর্বাভাস** — এখনো static/demo ডেটা। বাস্তবে BMD বা কোনো আবহাওয়া API-তে সংযুক্ত করতে হবে।
- ⚠️ **বাজার দাম সূচক (Price Index)** — demo সংখ্যা। বাস্তবে সরকারি DAM (Department of Agricultural Marketing) ফিড ব্যবহার করা উচিত।
- ⚠️ **ঋণ/বীমা** — আবেদন রেকর্ড হয়, কিন্তু আসল অনুমোদন/বিতরণ প্রক্রিয়া manual/bank-side, এবং আর্থিক সেবা দিতে বাংলাদেশে regulatory লাইসেন্স প্রয়োজন।

---

## ৪. Production-এ Deploy করার আগে যা করতে হবে

1. **Real payment gateway integrate করুন** (bKash/Nagad Merchant API) — এর জন্য
   ব্যবসা registration ও তাদের সাথে চুক্তি লাগবে।
2. **NID verification API** সরকারি সংস্থার সাথে চুক্তির মাধ্যমে সংযুক্ত করুন।
3. **আর্থিক সেবার জন্য প্রয়োজনীয় লাইসেন্স** (ঋণ, বীমা, escrow) নিশ্চিত করুন —
   এটা আইনি বিষয়, কোডিং না।
4. **PostgreSQL-এ migrate করুন** যদি একাধিক সার্ভার/high traffic আশা করেন
   (SQLite single-file হওয়ায় concurrent write-heavy load-এ সীমাবদ্ধতা আছে)।
5. **HTTPS বাধ্যতামূলক করুন**, `.env`-এর `JWT_SECRET` ও `CORS_ORIGIN` বদলান।
6. **AI rate limit** (`server/routes/ai.js`-এ `aiLimiter`) আপনার প্রত্যাশিত
   ব্যবহারকারী সংখ্যা অনুযায়ী টিউন করুন — এটাই সবচেয়ে ব্যয়বহুল অংশ।
7. **Regular database backup** নিশ্চিত করুন (`server/db/nade.sqlite3` ফাইল)।
8. **Logging ও monitoring** (Sentry/Datadog ইত্যাদি) যোগ করুন যাতে production
   error গুলো ধরা পড়ে।

---

## ৫. উন্নয়ন — নতুন ফিচার যোগ করা

- নতুন API রুট: `server/routes/*.js`-এ যোগ করুন, `server/index.js`-এ `app.use()` করুন।
- ডাটাবেস স্কিমা বদলাতে চাইলে: `server/db/database.js`-এ টেবিল সংজ্ঞা পরিবর্তন করুন
  (SQLite-এ migration tool নেই এখানে, dev-এ শুধু `.sqlite3` ফাইল মুছে আবার চালান)।
- Frontend সব API কল `public/index.html`-এর `apiFetch()` helper দিয়ে করে —
  নতুন কল করতে হলে সেটাই ব্যবহার করুন।

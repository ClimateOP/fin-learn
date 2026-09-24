# FinLearn — Setup

## 1. Firebase
1. https://console.firebase.google.com → Create project
2. Build → Authentication → Sign-in method → enable **Email/Password**
3. Build → Firestore Database → Create database → start in **test mode**
4. Project settings → Your apps → Web app → copy the config
5. Paste it into `js/firebase-config.js` (replace the `firebaseConfig` object)

## 2. Gemini API key
1. https://aistudio.google.com/apikey → create a free key
2. Paste it into `js/gemini-service.js` as `GEMINI_API_KEY`
3. ⚠️ This key is client-side (visible in browser) — fine for a demo/internship
   submission, but before any real deployment move `callGemini()` into a
   Firebase Cloud Function so the key stays server-side.

## 3. Run it
Any static server works, e.g.:
```
npx serve .
```
Firebase Auth requires `http://localhost` or a real domain — opening the
file directly (`file://`) will not work.

## Pages
- `index.html` — landing
- `signup.html` / `login.html` — auth + age group selection
- `dashboard.html` — courses matched to age group
- `course.html` — AI-generated lesson (Gemini)
- `quiz.html` — 10 AI-generated MCQs
- `results.html` — score + retake

## Data model (Firestore)
```
users/{uid}: {
  email, ageGroup: "kids"|"teens"|"adults",
  completedCourses: [{ topic, score, total, date }]
}
```

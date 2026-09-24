// ===== GEMINI API SERVICE (PLACEHOLDER) =====
// Get a free key at https://aistudio.google.com/apikey
// NOTE: key is client-side for demo speed. Before any real launch, move this
// call behind a Firebase Cloud Function so the key isn't exposed in the browser.

const GEMINI_API_KEY = 'GEMINI_API_KEY';
const GEMINI_MODEL = 'gemini-2.0-flash';
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`;

async function callGemini(prompt) {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
    }),
  });
  if (!res.ok) throw new Error(`Gemini API error: ${res.status}`);
  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
}

// Generate a written course for a topic + age group + difficulty
export async function generateCourse(topic, ageGroup, difficulty) {
  const prompt = `Write a short, engaging finance course for a "${ageGroup}" audience
at "${difficulty}" difficulty, on the topic: "${topic}".
Structure it as: a short intro, 3-5 sections with headers, and a one-line summary.
Use simple language appropriate for the audience. Keep it under 500 words.
Return plain text with "## " before each section header.`;
  return callGemini(prompt);
}

// Generate 10 MCQs based on the course content just shown
export async function generateQuiz(courseText, topic) {
  const prompt = `Based on this finance course text, write exactly 10 multiple-choice
questions testing understanding of "${topic}". Each question has 4 options and exactly
one correct answer. Return ONLY valid JSON, no markdown fences, in this exact shape:
[{"question":"...", "options":["A","B","C","D"], "correctIndex":0}, ...]

Course text:
"""${courseText}"""`;
  const raw = await callGemini(prompt);
  const cleaned = raw.replace(/```json|```/g, '').trim();
  try {
    return JSON.parse(cleaned);
  } catch (e) {
    console.error('Failed to parse quiz JSON:', raw);
    throw new Error('Quiz generation returned invalid format. Try again.');
  }
}

// Client-side helpers that call our own API routes.
export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
}

async function post<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data as T;
}

export async function generateCourse(topic: string, ageGroup: string, difficulty: string) {
  const { text } = await post<{ text: string }>("/api/course", { topic, ageGroup, difficulty });
  return text;
}

export async function generateQuiz(courseText: string, topic: string) {
  const { questions } = await post<{ questions: QuizQuestion[] }>("/api/quiz", { courseText, topic });
  return questions;
}

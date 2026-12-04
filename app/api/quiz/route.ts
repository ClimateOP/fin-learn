import { NextResponse } from "next/server";
import { callGroq } from "@/lib/groq";

export async function POST(req: Request) {
  try {
    const { courseText, topic } = await req.json();
    if (!topic) return NextResponse.json({ error: "Missing topic" }, { status: 400 });

    const prompt = `Based on this finance course text for an Indian audience, write exactly 10 multiple-choice
questions testing understanding of "${topic}". Use Indian Rupees (₹) for any money amounts. Each question has 4 options and exactly
one correct answer. Return ONLY a JSON object in this exact shape:
{"questions":[{"question":"...","options":["A","B","C","D"],"correctIndex":0}]}

Course text:
"""${courseText || `General overview of ${topic}`}"""`;

    const raw = await callGroq(prompt, { json: true });
    let questions;
    try {
      const parsed = JSON.parse(raw.replace(/```json|```/g, "").trim());
      questions = Array.isArray(parsed) ? parsed : parsed.questions;
    } catch {
      throw new Error("Quiz generation returned invalid format. Try again.");
    }
    if (!Array.isArray(questions) || questions.length === 0) {
      throw new Error("Quiz generation returned no questions. Try again.");
    }
    return NextResponse.json({ questions });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

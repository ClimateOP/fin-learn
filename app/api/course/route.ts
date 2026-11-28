import { NextResponse } from "next/server";
import { callGroq } from "@/lib/groq";

export async function POST(req: Request) {
  try {
    const { topic, ageGroup, difficulty } = await req.json();
    if (!topic || !ageGroup || !difficulty) {
      return NextResponse.json({ error: "Missing topic, ageGroup or difficulty" }, { status: 400 });
    }

    const prompt = `Write a short, engaging finance course for a "${ageGroup}" audience
at "${difficulty}" difficulty, on the topic: "${topic}".
Structure it as: a short intro, 3-5 sections with headers, and a one-line summary.
Use simple language appropriate for the audience. Keep it under 500 words.
Return plain text with "## " before each section header.`;

    const text = await callGroq(prompt);
    return NextResponse.json({ text });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { callGroq } from "@/lib/groq";

export async function POST(req: Request) {
  try {
    const { topic, ageGroup, difficulty } = await req.json();
    if (!topic || !ageGroup || !difficulty) {
      return NextResponse.json({ error: "Missing topic, ageGroup or difficulty" }, { status: 400 });
    }

    const prompt = `Write a short, engaging finance course tailored for an Indian "${ageGroup}" audience
at "${difficulty}" difficulty, on the topic: "${topic}".
Use Indian Rupees (₹ / INR) for all money amounts and relevant Indian financial examples where helpful (such as UPI, savings accounts, FDs, SIPs, mutual funds, PPF/EPF/NPS, CIBIL score, or Indian tax concepts), explained simply for the age group.
Structure it as: a short intro, 3-5 sections with headers, and a one-line summary.
Keep it under 500 words. Return plain text with "## " before each section header.`;

    const text = await callGroq(prompt);
    return NextResponse.json({ text });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

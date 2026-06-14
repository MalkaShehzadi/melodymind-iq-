import { NextResponse } from "next/server";
import { AzureOpenAI } from "openai";
import "@azure/openai/types";
import { generateMockMusic, type MusicData } from "@/lib/musicGenerator";

interface GenerateRequest {
  prompt?: string;
  iqContext?: string;
}

const fallbackPrompt = "Create a calm cinematic melody with warm pads.";

function buildFallback(prompt: string, iqContext: string) {
  return {
    ...generateMockMusic(prompt, iqContext),
    source: "mock",
  };
}

function getSystemPrompt() {
  return [
    "You are MelodyMind IQ, an AI music sketch composer.",
    "Generate concise Tone.js-friendly music parameters as JSON only.",
    "Return exactly these fields: notes, durations, bpm, genre, description.",
    "notes must be an array of pitch strings like C4, D4, E4, G4, A4, C5.",
    "durations must be an array of positive beat lengths that matches notes.",
    "Prefer C major notes, smooth stepwise movement, longer values, and calm cinematic phrasing.",
    "Use BPM 80-110 unless the prompt clearly requests more energy.",
    "Do not include markdown, comments, or extra wrapper keys.",
  ].join(" ");
}

function normalizeMusicData(value: Partial<MusicData>, prompt: string, iqContext: string): MusicData {
  const fallback = generateMockMusic(prompt, iqContext);
  const notes = Array.isArray(value.notes) && value.notes.length > 0 ? value.notes.map(String) : fallback.notes;
  const durations =
    Array.isArray(value.durations) && value.durations.length > 0
      ? value.durations.map((duration) => Number(duration)).filter((duration) => Number.isFinite(duration) && duration > 0)
      : fallback.durations;

  return {
    notes,
    durations: durations.length === notes.length ? durations : fallback.durations,
    bpm: Number.isFinite(Number(value.bpm)) ? Number(value.bpm) : fallback.bpm,
    genre: typeof value.genre === "string" && value.genre.trim() ? value.genre : fallback.genre,
    description:
      typeof value.description === "string" && value.description.trim() ? value.description : fallback.description,
  };
}

function parseModelContent(content: string) {
  const trimmed = content.trim();
  const jsonMatch = trimmed.match(/\{[\s\S]*\}/);
  const json = jsonMatch?.[0] ?? trimmed;

  return JSON.parse(json) as Partial<MusicData>;
}

export async function POST(request: Request) {
  const { prompt = fallbackPrompt, iqContext = "" } = (await request.json().catch(() => ({}))) as GenerateRequest;
  const apiKey = process.env.AZURE_OPENAI_API_KEY;
  const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
  const deployment = process.env.AZURE_OPENAI_DEPLOYMENT_NAME;

  if (!apiKey || !endpoint || !deployment || apiKey === "your-api-key-here") {
    return NextResponse.json(buildFallback(prompt, iqContext));
  }

  try {
    const client = new AzureOpenAI({
      endpoint,
      apiKey,
      deployment,
      apiVersion: "2024-10-21",
    });

    const completion = await client.chat.completions.create({
      model: deployment,
      messages: [
        {
          role: "system",
          content: getSystemPrompt(),
        },
        {
          role: "user",
          content: JSON.stringify({ prompt, iqContext }),
        },
      ],
      temperature: 0.7,
      max_tokens: 500,
      response_format: { type: "json_object" },
    });

    const content = completion.choices[0]?.message?.content;

    if (typeof content !== "string") {
      return NextResponse.json(buildFallback(prompt, iqContext));
    }

    return NextResponse.json({
      ...normalizeMusicData(parseModelContent(content), prompt, iqContext),
      source: "azure-openai",
    });
  } catch {
    return NextResponse.json(buildFallback(prompt, iqContext));
  }
}

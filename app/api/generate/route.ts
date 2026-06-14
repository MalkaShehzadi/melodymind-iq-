import { NextResponse } from "next/server";
import { generateMockMusic, type MusicData } from "@/lib/musicGenerator";

interface GenerateRequest {
  prompt?: string;
  iqContext?: string;
}

const fallbackPrompt = "Create a calm cinematic melody with warm pads.";
const isDevelopment = process.env.NODE_ENV === "development";

class AzureGenerationError extends Error {
  status?: number;
  responseText?: string;
  path?: string;

  constructor(message: string, status?: number, responseText?: string, path?: string) {
    super(message);
    this.name = "AzureGenerationError";
    this.status = status;
    this.responseText = responseText;
    this.path = path;
  }
}

function withDebugFields<T extends Record<string, unknown>>(data: T, azureConfigured: boolean) {
  if (!isDevelopment) {
    return data;
  }

  return {
    ...data,
    azureConfigured,
  };
}

function buildFallback(prompt: string, iqContext: string, azureConfigured: boolean) {
  return withDebugFields({
    ...generateMockMusic(prompt, iqContext),
    source: "mock",
  }, azureConfigured);
}

function getSystemPrompt() {
  return [
    "You are MelodyMind IQ, an AI music sketch composer.",
    "Generate concise Tone.js-friendly music parameters as JSON only.",
    "Return exactly these fields: notes, durations, bpm, genre, description.",
    "notes must be an array of pitch strings like C4, D4, E4, G4, A4, C5, and durations must match notes one-for-one.",
    "durations must be an array of positive beat lengths that matches notes.",
    "Do not reuse the same melody for different moods. Mood must change BPM, register, rhythm density, interval size, and contour.",
    "Calm: BPM 70-90, lower/mid register, mostly stepwise notes, long durations from 1.5 to 4 beats.",
    "Cinematic: BPM 85-105, wider octave movement, rising then resolving contour, medium-long durations.",
    "Happy or uplifting: BPM 110-125, brighter higher notes, more upward leaps, shorter 0.5 to 1.5 beat values.",
    "Energetic: BPM 128-145, repeated pulses, short 0.25 to 0.75 beat values, driving contour.",
    "Dark or sad: BPM 75-95, A minor or moody tones, descending contour, slower rhythm.",
    "Prefer C major for neutral, calm, cinematic, happy, and energetic prompts; use A minor for dark or sad prompts.",
    "Use the provided iqContext as retrieval context for genre, mood, BPM, arrangement, and melody decisions.",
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

function getAzureChatCompletionsUrl(endpoint: string, deployment: string) {
  const trimmedEndpoint = endpoint.replace(/\/$/, "");
  return `${trimmedEndpoint}/openai/deployments/${encodeURIComponent(
    deployment,
  )}/chat/completions?api-version=2024-02-15-preview`;
}

function getAzureResponsesUrl(endpoint: string) {
  const trimmedEndpoint = endpoint.replace(/\/$/, "").replace(/\/openai\/v1$/, "");
  return `${trimmedEndpoint}/openai/v1/responses`;
}

async function generateWithChatCompletions(apiKey: string, endpoint: string, deployment: string, prompt: string, iqContext: string) {
  const response = await fetch(getAzureChatCompletionsUrl(endpoint, deployment), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "api-key": apiKey,
    },
    body: JSON.stringify({
      messages: [
        {
          role: "system",
          content: getSystemPrompt(),
        },
        {
          role: "user",
          content: JSON.stringify({
            prompt,
            iqContext,
            task: "Generate a short melody for the Tone.js app as structured JSON.",
          }),
        },
      ],
      temperature: 0.7,
      max_tokens: 500,
      response_format: { type: "json_object" },
    }),
  });

  if (!response.ok) {
    const responseText = await response.text();
    throw new AzureGenerationError("Azure chat completions request failed.", response.status, responseText, "chat-completions");
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;

  if (typeof content !== "string") {
    throw new AzureGenerationError("Azure chat completions response did not include message content.", undefined, undefined, "chat-completions");
  }

  return content;
}

async function generateWithResponsesApi(apiKey: string, endpoint: string, deployment: string, prompt: string, iqContext: string) {
  const response = await fetch(getAzureResponsesUrl(endpoint), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "api-key": apiKey,
    },
    body: JSON.stringify({
      model: deployment,
      instructions: getSystemPrompt(),
      input: JSON.stringify({
        prompt,
        iqContext,
        task: "Generate a short melody for the Tone.js app as structured JSON.",
      }),
      temperature: 0.7,
      max_output_tokens: 500,
      text: {
        format: { type: "json_object" },
      },
    }),
  });

  if (!response.ok) {
    const responseText = await response.text();
    throw new AzureGenerationError("Azure responses request failed.", response.status, responseText, "responses");
  }

  const data = await response.json();
  const content = data?.output_text;

  if (typeof content !== "string") {
    throw new AzureGenerationError("Azure responses API did not include output_text.", undefined, JSON.stringify(data), "responses");
  }

  return content;
}

export async function POST(request: Request) {
  const { prompt = fallbackPrompt, iqContext = "" } = (await request.json().catch(() => ({}))) as GenerateRequest;
  const apiKey = process.env.AZURE_OPENAI_API_KEY;
  const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
  const deployment = process.env.AZURE_OPENAI_DEPLOYMENT;
  const azureConfigured = Boolean(apiKey && endpoint && deployment && apiKey !== "your-api-key-here");

  try {
    if (!apiKey || !endpoint || !deployment || apiKey === "your-api-key-here") {
      throw new AzureGenerationError("Azure OpenAI environment variables are not fully configured.");
    }

    let content: string;

    try {
      content = await generateWithChatCompletions(apiKey, endpoint, deployment, prompt, iqContext);
    } catch (chatError) {
      const azureError =
        chatError instanceof AzureGenerationError
          ? chatError
          : new AzureGenerationError("Azure chat completions generation failed.", undefined, undefined, "chat-completions");

      console.error("Azure chat completions failed; trying responses API", {
        message: azureError.message,
        status: azureError.status ?? null,
        responseText: azureError.responseText ?? null,
        azureConfigured,
      });

      content = await generateWithResponsesApi(apiKey, endpoint, deployment, prompt, iqContext);
    }

    return NextResponse.json(withDebugFields({
      ...normalizeMusicData(parseModelContent(content), prompt, iqContext),
      source: "azure-openai",
    }, azureConfigured));
  } catch (error) {
    const azureError = error instanceof AzureGenerationError ? error : new AzureGenerationError("Azure OpenAI generation failed.");

    console.error("Azure OpenAI generation failed", {
      message: azureError.message,
      status: azureError.status ?? null,
      responseText: azureError.responseText ?? null,
      path: azureError.path ?? null,
      azureConfigured,
    });

    return NextResponse.json(buildFallback(prompt, iqContext, azureConfigured));
  }
}

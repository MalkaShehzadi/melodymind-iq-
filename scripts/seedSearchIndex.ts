import fs from "node:fs";
import path from "node:path";

interface EnvValues {
  AZURE_SEARCH_ENDPOINT?: string;
  AZURE_SEARCH_KEY?: string;
  AZURE_SEARCH_INDEX?: string;
}

interface MusicContextDocument {
  id: string;
  content: string;
  category: string;
  source: string;
}

const documents: MusicContextDocument[] = [
  {
    id: "genre-cinematic",
    category: "genre",
    source: "MelodyMind seed: cinematic genre",
    content:
      "Cinematic music uses broad dynamic arcs, spacious motifs, octave motion, suspended tension, and resolving cadences. BPM often sits around 85-105 for dramatic cue sketches.",
  },
  {
    id: "genre-energetic",
    category: "genre",
    source: "MelodyMind seed: energetic genre",
    content:
      "Energetic tracks use short note values, repeated pulses, syncopated accents, higher BPM, and strong forward motion. BPM often ranges from 128-145.",
  },
  {
    id: "genre-calm",
    category: "genre",
    source: "MelodyMind seed: calm genre",
    content:
      "Calm music favors stepwise melodies, lower and mid registers, soft contours, long durations, open intervals, and slow harmonic rhythm. BPM often ranges from 70-90.",
  },
  {
    id: "genre-uplifting",
    category: "genre",
    source: "MelodyMind seed: uplifting genre",
    content:
      "Uplifting music uses major-key color, rising contours, brighter registers, buoyant phrase endings, and moderate rhythmic activity. BPM often ranges from 110-125.",
  },
  {
    id: "genre-dark",
    category: "genre",
    source: "MelodyMind seed: dark genre",
    content:
      "Dark music often uses A minor or modal colors, descending contours, narrow motifs, lower register tension, and slower pacing. BPM often ranges from 75-95.",
  },
  {
    id: "genre-acoustic",
    category: "genre",
    source: "MelodyMind seed: acoustic genre",
    content:
      "Acoustic music favors organic phrasing, singable intervals, folk-like movement, moderate tempos, and warm consonant tones. BPM often ranges from 95-115.",
  },
  {
    id: "mood-bpm-map",
    category: "tempo",
    source: "MelodyMind seed: mood-to-BPM mappings",
    content:
      "Mood-to-BPM guide: calm 70-90, cinematic 85-105, uplifting 110-125, energetic 128-145, dark 75-95, acoustic 95-115, minimal 80-95.",
  },
  {
    id: "music-theory-melody-generation",
    category: "theory",
    source: "MelodyMind seed: melody generation theory",
    content:
      "For distinct melody generation, vary tempo, register, rhythm density, interval size, and contour. Calm should be long and stepwise; energetic should be short and pulsed; cinematic should rise and resolve; dark should descend and lean minor.",
  },
];

function loadEnvFile(): EnvValues {
  const envPath = path.join(process.cwd(), ".env.local");
  const values: EnvValues = {};

  if (!fs.existsSync(envPath)) {
    return values;
  }

  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);

  lines.forEach((line) => {
    const trimmed = line.trim();
    const separatorIndex = trimmed.indexOf("=");

    if (!trimmed || trimmed.startsWith("#") || separatorIndex === -1) {
      return;
    }

    const key = trimmed.slice(0, separatorIndex) as keyof EnvValues;
    const value = trimmed.slice(separatorIndex + 1);

    if (key === "AZURE_SEARCH_ENDPOINT" || key === "AZURE_SEARCH_KEY" || key === "AZURE_SEARCH_INDEX") {
      values[key] = value;
    }
  });

  return values;
}

async function seedSearchIndex() {
  const env = { ...loadEnvFile(), ...process.env };
  const endpoint = env.AZURE_SEARCH_ENDPOINT;
  const apiKey = env.AZURE_SEARCH_KEY;
  const indexName = env.AZURE_SEARCH_INDEX ?? "music-context";

  if (!endpoint || !apiKey) {
    throw new Error("AZURE_SEARCH_ENDPOINT and AZURE_SEARCH_KEY are required.");
  }

  const baseUrl = endpoint.replace(/\/$/, "");
  const response = await fetch(`${baseUrl}/indexes/${encodeURIComponent(indexName)}/docs/index?api-version=2024-05-01-preview`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "api-key": apiKey,
    },
    body: JSON.stringify({
      value: documents.map((document) => ({
        "@search.action": "mergeOrUpload",
        ...document,
      })),
    }),
  });

  if (!response.ok) {
    throw new Error(`Azure Search seed failed with ${response.status}: ${await response.text()}`);
  }

  console.log(`Seeded ${documents.length} documents into ${indexName}.`);
}

seedSearchIndex().catch((error) => {
  console.error(error);
  process.exit(1);
});

export interface MusicData {
  notes: string[];
  durations: number[];
  bpm: number;
  genre: string;
  description: string;
}

type Mood = "calm" | "cinematic" | "uplifting" | "energetic" | "dark" | "acoustic" | "minimal" | "default";

const moodKeywords: Record<Mood, string[]> = {
  calm: ["calm", "calmer", "peaceful", "gentle", "soft", "ambient", "relax", "dreamy", "slow"],
  cinematic: ["cinematic", "epic", "dramatic", "film", "score", "trailer", "orchestral"],
  uplifting: ["uplift", "uplifting", "happy", "happier", "bright", "hopeful", "joy", "sunny"],
  energetic: ["energy", "energetic", "driving", "fast", "dance", "pulse", "power", "intense"],
  dark: ["dark", "moody", "somber", "sad", "minor", "tense", "mysterious"],
  acoustic: ["acoustic", "guitar", "organic", "folk", "warm"],
  minimal: ["minimal", "sparse", "simple", "meditative"],
  default: [],
};

const moodPresets: Record<Mood, MusicData & { mood: string }> = {
  calm: {
    genre: "Calm Ambient",
    notes: ["C4", "D4", "E4", "G4", "E4", "D4", "C4", "A3", "C4", "E4", "D4", "C4"],
    durations: [2, 1.5, 2.5, 3, 2, 1.5, 3, 2, 2.5, 2, 1.5, 4],
    bpm: 78,
    mood: "peaceful",
    description: "",
  },
  cinematic: {
    genre: "Cinematic Score",
    notes: ["C3", "G3", "C4", "E4", "G4", "B4", "A4", "G4", "E4", "D4", "G4", "C5"],
    durations: [2, 2, 1.5, 1.5, 2, 1, 2, 2, 1.5, 1.5, 2, 4],
    bpm: 92,
    mood: "wide and dramatic",
    description: "",
  },
  uplifting: {
    genre: "Uplifting Pop",
    notes: ["C4", "E4", "G4", "C5", "B4", "G4", "A4", "C5", "D5", "C5", "A4", "G4", "E4", "C5"],
    durations: [0.75, 0.75, 1, 1, 0.5, 0.5, 1, 0.75, 0.75, 1.25, 0.75, 0.75, 1, 2],
    bpm: 118,
    mood: "bright and happy",
    description: "",
  },
  energetic: {
    genre: "High Energy Synthwave",
    notes: ["C4", "C4", "G4", "A4", "C5", "A4", "G4", "E4", "G4", "A4", "C5", "D5", "C5", "A4", "G4", "E4"],
    durations: [0.5, 0.5, 0.5, 0.5, 0.75, 0.25, 0.5, 0.5, 0.5, 0.5, 0.75, 0.25, 0.5, 0.5, 0.5, 1.5],
    bpm: 136,
    mood: "driving and energetic",
    description: "",
  },
  dark: {
    genre: "Dark Ambient",
    notes: ["A3", "C4", "D4", "E4", "D4", "C4", "A3", "G3", "A3", "C4", "B3", "A3"],
    durations: [1.5, 1, 2, 1.5, 1, 2, 2.5, 1.5, 2, 1, 1.5, 3],
    bpm: 86,
    mood: "moody and tense",
    description: "",
  },
  acoustic: {
    genre: "Acoustic Folk",
    notes: ["D4", "E4", "G4", "A4", "G4", "E4", "D4", "C4", "D4", "E4", "G4", "D5"],
    durations: [1, 0.75, 1.25, 1.5, 1, 0.75, 1.5, 1, 1, 0.75, 1.25, 2.5],
    bpm: 104,
    mood: "organic and warm",
    description: "",
  },
  minimal: {
    genre: "Minimal Electronic",
    notes: ["C4", "E4", "C4", "D4", "E4", "G4", "E4", "D4"],
    durations: [2, 2, 1.5, 2.5, 2, 3, 1.5, 4],
    bpm: 88,
    mood: "sparse and meditative",
    description: "",
  },
  default: {
    genre: "Balanced Electronic",
    notes: ["C4", "D4", "E4", "G4", "A4", "G4", "E4", "D4", "C4", "E4", "G4", "C5"],
    durations: [1, 1, 1.25, 1, 1.5, 1, 1.25, 1, 1.5, 1, 1.25, 2],
    bpm: 100,
    mood: "balanced",
    description: "",
  },
};

function getLatestMoodIntent(text: string): Mood {
  let selectedMood: Mood = "default";
  let selectedIndex = -1;

  Object.entries(moodKeywords).forEach(([mood, keywords]) => {
    keywords.forEach((keyword) => {
      const index = text.lastIndexOf(keyword);

      if (index > selectedIndex) {
        selectedMood = mood as Mood;
        selectedIndex = index;
      }
    });
  });

  return selectedMood;
}

export function generateMockMusic(prompt: string, iqContext: string): MusicData {
  const lowerPrompt = prompt.toLowerCase();
  const lowerContext = iqContext.toLowerCase();
  const combined = `${lowerPrompt} ${lowerContext}`;
  const preset = moodPresets[getLatestMoodIntent(combined)];

  const description =
    `A ${preset.genre.toLowerCase()} composition inspired by: "${prompt.slice(0, 60)}...". ` +
    `The melody uses a distinct ${preset.mood} contour with matching rhythm, register, and tempo. ` +
    `Genre: ${preset.genre}, BPM: ${preset.bpm}.`;

  return {
    notes: preset.notes,
    durations: preset.durations,
    bpm: preset.bpm,
    genre: preset.genre,
    description,
  };
}

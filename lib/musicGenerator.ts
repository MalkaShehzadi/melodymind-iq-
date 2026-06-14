export interface MusicData {
  notes: string[];
  durations: number[];
  bpm: number;
  genre: string;
  description: string;
}

export function generateMockMusic(prompt: string, iqContext: string): MusicData {
  const lowerPrompt = prompt.toLowerCase();
  const lowerContext = iqContext.toLowerCase();
  const combined = `${lowerPrompt} ${lowerContext}`;

  const isCalm =
    combined.includes("calm") ||
    combined.includes("peaceful") ||
    combined.includes("gentle") ||
    combined.includes("soft") ||
    combined.includes("ambient");
  const isUplifting =
    combined.includes("uplift") ||
    combined.includes("happy") ||
    combined.includes("bright") ||
    combined.includes("hopeful");
  const isCinematic =
    combined.includes("cinematic") ||
    combined.includes("epic") ||
    combined.includes("dramatic") ||
    combined.includes("film");
  const isEnergetic =
    combined.includes("energy") ||
    combined.includes("energetic") ||
    combined.includes("driving") ||
    combined.includes("fast");

  let genre = "Calm Electronic";
  let notes = ["C4", "E4", "G4", "A4", "G4", "E4", "D4", "C4", "E4", "G4", "A4", "C5"];
  let durations = [1, 1, 1.5, 1, 1.25, 1, 1.5, 2, 1, 1, 1.5, 2];
  let bpm = 92;
  let mood = "calm";

  if (isCalm) {
    genre = "Calm Ambient";
    notes = ["C4", "E4", "G4", "E4", "D4", "C4", "A3", "C4", "D4", "E4", "G4", "C5"];
    durations = [1.5, 1, 2, 1.5, 1, 2, 1.5, 1, 1.5, 2, 1.5, 3];
    bpm = 84;
    mood = "peaceful";
  } else if (isCinematic) {
    genre = "Cinematic Ambient";
    notes = ["C3", "G3", "E4", "G4", "A4", "G4", "E4", "D4", "C4", "E4", "G4", "C5"];
    durations = [2, 1.5, 1.5, 2, 1, 1.5, 2, 1, 1.5, 1.5, 2, 3];
    bpm = 96;
    mood = "cinematic";
  } else if (isUplifting) {
    genre = "Uplifting Dream Pop";
    notes = ["C4", "D4", "E4", "G4", "A4", "G4", "E4", "G4", "A4", "B4", "C5", "G4"];
    durations = [1, 0.75, 1, 1.25, 1, 1, 1.25, 1, 0.75, 1, 1.5, 2];
    bpm = 108;
    mood = "uplifting";
  } else if (isEnergetic) {
    genre = "Warm Synthwave";
    notes = ["C4", "E4", "G4", "A4", "C5", "A4", "G4", "E4", "D4", "E4", "G4", "A4"];
    durations = [0.75, 0.75, 1, 0.75, 1.25, 0.75, 1, 0.75, 0.75, 1, 1, 1.5];
    bpm = 110;
    mood = "energized";
  }

  const description =
    `A ${genre.toLowerCase()} composition inspired by: "${prompt.slice(0, 60)}...". ` +
    `Built from C major scale tones, longer melodic values, and soft pad-friendly phrasing. ` +
    `Genre: ${genre}, BPM: ${bpm}, Mood: ${mood}.`;

  return {
    notes,
    durations,
    bpm,
    genre,
    description,
  };
}

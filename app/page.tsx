"use client";

import { useState, type ChangeEvent } from "react";
import {
  ChevronRight,
  CloudLightning,
  FileText,
  LoaderCircle,
  Music,
  Upload,
  Sparkles,
} from "lucide-react";
import { getFoundryIQContext } from "@/lib/mockFoundryIQ";
import MusicPlayer from "@/components/MusicPlayer";

export default function Home() {
  const [prompt, setPrompt] = useState("Compose a cinematic synthwave theme with evolving textures and a driving groove.");
  const [musicData, setMusicData] = useState<{
    notes: string[];
    durations: number[];
    bpm: number;
    genre: string;
    description: string;
  }>({
    notes: ["C4", "E4", "G4", "A4", "G4", "E4", "D4", "C4"],
    durations: [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 1],
    bpm: 124,
    genre: "Cinematic Synthwave",
    description:
      "An intelligent prompt engine designed to transform ideas into rich music sketches using AI-aware structure and expressive tonal movement.",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [uploadedText, setUploadedText] = useState<string | null>(null);
  const [iqContext, setIqContext] = useState<string | null>(null);
  const [iqCitations, setIqCitations] = useState<string[] | null>(null);

  const handleGenerate = async (nextPrompt = prompt) => {
    setIsLoading(true);
    const foundryContext = getFoundryIQContext(nextPrompt, uploadedText ?? undefined);
    const iqData = foundryContext.context;
    setIqContext(foundryContext.context);
    setIqCitations(foundryContext.citations);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt: nextPrompt, iqContext: iqData }),
      });

      if (!response.ok) {
        throw new Error("Unable to generate track.");
      }

      const generatedMusic = await response.json();
      setMusicData(generatedMusic);
      setIsPlaying(true);
    } catch (error) {
      console.error("Track generation failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefine = (refinement: string) => {
    const nextPrompt = `${prompt.trim()} ${refinement}`;
    setPrompt(nextPrompt);
    handleGenerate(nextPrompt);
  };

  const handleFileUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    setUploadedFileName(file.name);

    const reader = new FileReader();
    reader.onload = () => {
      const text = reader.result?.toString() ?? "";
      setUploadedText(text);
      console.log("Uploaded file content:", text);
    };
    reader.onerror = () => {
      setUploadedText("Unable to read file content.");
    };
    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen px-6 py-6 lg:px-10">
      <header className="mb-8 flex flex-col gap-6 rounded-[32px] border border-slate-700/70 bg-slate-950/80 p-6 shadow-[0_40px_120px_rgba(15,23,42,0.45)] backdrop-blur-xl lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-3 rounded-full bg-slate-900/80 px-4 py-2 text-sm text-slate-300 shadow-inner shadow-black/10">
            <Music className="h-4 w-4 text-violet-400" />
            AI Music Composer
          </div>
          <div>
            <p className="text-3xl font-semibold tracking-tight text-slate-50 sm:text-4xl">
              MelodyMind IQ
            </p>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-400 sm:text-base">
              Turn ideas & context into music with a premium AI-driven composer interface powered by Foundry IQ.
            </p>
          </div>
        </div>
        <button className="inline-flex items-center gap-3 rounded-full bg-violet-500 px-5 py-3 text-sm font-semibold text-white shadow-[0_20px_60px_rgba(139,92,246,0.28)] transition hover:bg-violet-400">
          <CloudLightning className="h-4 w-4" />
          Sign in with Microsoft
        </button>
      </header>

      <main className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)_320px]">
        <section className="glass-card flex flex-col gap-5 rounded-[32px] p-6">
          <div className="flex items-center justify-between gap-4 text-slate-300">
            <div>
              <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Prompt</p>
              <h2 className="mt-2 text-2xl font-semibold text-slate-100">Creative Input</h2>
            </div>
            <Sparkles className="h-6 w-6 text-cyan-400" />
          </div>

          <label className="block">
            <textarea
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              rows={8}
              className="w-full rounded-3xl border border-slate-700/80 bg-slate-950/90 px-4 py-4 text-sm text-slate-100 outline-none ring-1 ring-slate-700/60 transition focus:border-violet-400 focus:ring-violet-400/30"
              placeholder="Describe your ideal track, mood, instrumentation, and narrative direction..."
            />
          </label>

          <div className="space-y-4">
            <label className="group flex cursor-pointer items-center justify-between rounded-3xl border border-slate-700/80 bg-slate-950/90 px-4 py-4 text-sm text-slate-300 transition hover:border-violet-400/60">
              <div className="flex items-center gap-3">
                <Upload className="h-5 w-5 text-violet-300" />
                <div>
                  <p className="font-medium text-slate-100">Upload context file</p>
                  <p className="text-xs text-slate-500">Add lyrics, briefs, or audio notes</p>
                </div>
              </div>
              <input type="file" className="hidden" onChange={handleFileUpload} />
            </label>
            {uploadedFileName ? (
              <p className="rounded-3xl bg-slate-900/80 px-4 py-3 text-sm text-slate-300">Selected file: {uploadedFileName}</p>
            ) : null}
            {uploadedText ? (
              <div className="rounded-3xl border border-slate-700/80 bg-slate-900/80 px-4 py-4 text-sm text-slate-200">
                <p className="mb-3 text-xs uppercase tracking-[0.24em] text-slate-500">Uploaded text preview</p>
                <pre className="max-h-40 overflow-y-auto whitespace-pre-wrap break-words text-slate-300">{uploadedText}</pre>
              </div>
            ) : null}
          </div>

          <button
            onClick={() => handleGenerate()}
            className="mt-auto inline-flex items-center justify-center gap-3 rounded-full bg-gradient-to-r from-violet-500 to-cyan-500 px-6 py-4 text-base font-semibold text-white shadow-[0_20px_60px_rgba(59,130,246,0.3)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <LoaderCircle className="h-5 w-5 animate-spin" />
                Generating AI Music...
              </>
            ) : (
              <>
                Generate Track
                <ChevronRight className="h-4 w-4" />
              </>
            )}
          </button>

          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
            {[
              ["Make it Happier", "Make the track happier with brighter harmonies, uplifting melodic movement, and a sunny major-key feel."],
              ["Add More Energy", "Add more energy with a faster pulse, stronger rhythmic drive, and more forward momentum."],
              ["Make it Calmer", "Make the track calmer with softer dynamics, slower pacing, and a peaceful atmospheric mood."],
            ].map(([label, refinement]) => (
              <button
                key={label}
                type="button"
                onClick={() => handleRefine(refinement)}
                disabled={isLoading}
                className="inline-flex items-center justify-center rounded-3xl border border-slate-700/80 bg-slate-950/90 px-4 py-3 text-sm font-semibold text-slate-100 transition hover:border-cyan-400/60 hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {label}
              </button>
            ))}
          </div>
        </section>

        <section className="glass-card rounded-[32px] p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Now playing</p>
              <h2 className="mt-2 text-3xl font-semibold text-slate-50">{musicData.genre || "MelodyMind Audio Preview"}</h2>
            </div>
            <div className="rounded-full border border-slate-700/80 bg-slate-900/90 px-4 py-2 text-sm text-slate-200">
              {musicData.genre}
            </div>
          </div>

          <div className="mt-6">
            <MusicPlayer
              key={`${musicData.genre}-${musicData.bpm}-${musicData.notes.join("-")}`}
              notes={musicData.notes}
              durations={musicData.durations}
              bpm={musicData.bpm}
              isPlaying={isPlaying}
              onPlay={() => setIsPlaying(true)}
              onStop={() => setIsPlaying(false)}
            />
          </div>

          <div className="mt-5 grid gap-4 rounded-[28px] border border-slate-700/80 bg-slate-950/80 p-5 md:grid-cols-[180px_minmax(0,1fr)]">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Current genre</p>
              <p className="mt-2 text-lg font-semibold text-slate-100">{musicData.genre}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Description</p>
              <p className="mt-2 text-sm leading-7 text-slate-300">{musicData.description}</p>
            </div>
          </div>
        </section>

        <aside className="space-y-6">
          <div className="glass-panel rounded-[32px] p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-slate-500">AI music description</p>
                <h2 className="mt-3 text-xl font-semibold text-slate-100">Intelligent composition insights</h2>
              </div>
              <Sparkles className="h-6 w-6 text-cyan-300" />
            </div>
            <p className="mt-5 text-sm leading-7 text-slate-300">
              {musicData?.description ?? "Generate a track to see the AI analysis and creative breakdown of your new music concept."}
            </p>
            <div className="mt-6 grid gap-3 rounded-3xl border border-slate-700/80 bg-slate-900/90 p-4 text-sm text-slate-300">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-300">
                  <Music className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-semibold text-slate-100">Adaptive harmony</p>
                  <p className="text-slate-500">Designed for mood-driven progressions.</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-300">
                  <FileText className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-semibold text-slate-100">Document context</p>
                  <p className="text-slate-500">IQ file details inform the track narrative.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="glass-panel rounded-[32px] p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Foundry IQ citations</p>
                <h2 className="mt-3 text-xl font-semibold text-slate-100">Context sources</h2>
              </div>
              <Music className="h-6 w-6 text-violet-400" />
            </div>
            <div className="mt-5 rounded-3xl border border-slate-700/80 bg-slate-950/90 p-4 text-sm text-slate-300">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Foundry IQ context</p>
              <p className="mt-3 leading-7 text-slate-300">{iqContext ?? "Generate a track to load Foundry IQ context and citations."}</p>
            </div>
            <ul className="mt-5 space-y-3 text-sm text-slate-300">
              {(iqCitations ?? []).map((citation) => (
                <li key={citation} className="flex items-start gap-3 rounded-3xl border border-slate-700/80 bg-slate-950/90 px-4 py-3">
                  <span className="mt-1 inline-flex h-8 w-8 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-300">
                    <FileText className="h-4 w-4" />
                  </span>
                  <p>{citation}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="glass-panel rounded-[32px] p-6">
            <div className="flex items-center gap-3 text-slate-300">
              <Sparkles className="h-5 w-5 text-cyan-300" />
              <p className="text-sm">Ready to scale with Foundry IQ and deliver premium music experiences.</p>
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}

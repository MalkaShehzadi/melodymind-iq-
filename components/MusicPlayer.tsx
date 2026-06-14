"use client";

import { useEffect, useRef, useState } from "react";
import * as Tone from "tone";
import MidiWriter from "midi-writer-js";
import { Download, LoaderCircle, Play, Pause, Square } from "lucide-react";

interface MusicPlayerProps {
  notes: string[];
  durations: number[];
  bpm: number;
  isPlaying: boolean;
  onPlay: () => void;
  onStop: () => void;
}

const padChords: Record<string, string[]> = {
  C: ["C3", "E3", "G3", "B3"],
  D: ["D3", "F3", "A3", "C4"],
  E: ["E3", "G3", "B3", "D4"],
  F: ["F3", "A3", "C4", "E4"],
  G: ["G2", "B2", "D3", "F3"],
  A: ["A2", "C3", "E3", "G3"],
  B: ["B2", "D3", "F3", "A3"],
};

function getPadChord(note: string) {
  const root = note.match(/[A-G]/)?.[0] ?? "C";
  return padChords[root] ?? padChords.C;
}

function beatDurationToMidiDuration(duration: number) {
  const durationMap: Record<string, string | string[]> = {
    "0.25": "16",
    "0.5": "8",
    "0.75": "d8",
    "1": "4",
    "1.25": ["4", "16"],
    "1.5": "d4",
    "2": "2",
    "2.5": ["2", "8"],
    "3": "d2",
    "4": "1",
  };
  const roundedDuration = Math.round(duration * 4) / 4;

  return durationMap[String(roundedDuration)] ?? "4";
}

export default function MusicPlayer({
  notes,
  durations,
  bpm,
  isPlaying,
  onPlay,
  onStop,
}: MusicPlayerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const analyserRef = useRef<Tone.Analyser | null>(null);
  const melodySynthRef = useRef<Tone.PolySynth | null>(null);
  const padSynthRef = useRef<Tone.PolySynth | null>(null);
  const outputRef = useRef<Tone.Gain | null>(null);
  const partRef = useRef<Tone.Part | null>(null);
  const rafRef = useRef<number | null>(null);
  const [playerBpm, setPlayerBpm] = useState(bpm);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    const output = new Tone.Gain(0.78).toDestination();
    const reverb = new Tone.Reverb({ decay: 5.2, wet: 0.42 });
    const chorus = new Tone.Chorus({ frequency: 0.8, delayTime: 4.5, depth: 0.45, wet: 0.26 }).start();
    const melodySynth = new Tone.PolySynth(Tone.AMSynth, {
      harmonicity: 1.5,
      oscillator: { type: "sine" },
      envelope: { attack: 0.18, decay: 0.35, sustain: 0.62, release: 1.4 },
      modulation: { type: "triangle" },
      modulationEnvelope: { attack: 0.25, decay: 0.2, sustain: 0.35, release: 1.2 },
    }).connect(chorus);

    const padSynth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: "triangle" },
      envelope: { attack: 1.4, decay: 0.7, sustain: 0.55, release: 3.2 },
      volume: -17,
    }).connect(reverb);

    chorus.connect(reverb);
    reverb.connect(output);

    const analyser = new Tone.Analyser("waveform", 256);
    output.connect(analyser);

    melodySynthRef.current = melodySynth;
    padSynthRef.current = padSynth;
    outputRef.current = output;
    analyserRef.current = analyser;

    return () => {
      partRef.current?.dispose();
      melodySynth.dispose();
      padSynth.dispose();
      chorus.dispose();
      reverb.dispose();
      output.dispose();
      analyser.dispose();
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
      Tone.Transport.stop();
      Tone.Transport.cancel();
    };
  }, []);

  useEffect(() => {
    Tone.Transport.bpm.value = playerBpm;
  }, [playerBpm]);

  useEffect(() => {
    if (!melodySynthRef.current || !padSynthRef.current) return;

    partRef.current?.dispose();
    Tone.Transport.cancel();

    const sequence = notes.map((note, index) => {
      const time = durations.slice(0, index).reduce((sum, value) => sum + value, 0);
      return [time, { index, pitch: note, duration: durations[index] }] as [
        number,
        { index: number; pitch: string; duration: number },
      ];
    });

    const part = new Tone.Part((time, value) => {
      melodySynthRef.current?.triggerAttackRelease(value.pitch, value.duration, time);

      if (value.index % 4 === 0) {
        const padChord = getPadChord(value.pitch);
        padSynthRef.current?.triggerAttackRelease(padChord, value.duration * 3.5, time);
      }
    }, sequence).start(0);

    partRef.current = part;
    Tone.Transport.position = 0;

    if (isPlaying) {
      Tone.Transport.start();
    } else {
      Tone.Transport.stop();
    }

    return () => {
      part.dispose();
      Tone.Transport.cancel();
    };
  }, [notes, durations, isPlaying]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const analyser = analyserRef.current;
    if (!canvas || !analyser) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const draw = () => {
      const buffer = analyser.getValue();
      const width = canvas.width;
      const height = canvas.height;

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
      ctx.fillRect(0, 0, width, height);

      ctx.lineWidth = 2;
      ctx.strokeStyle = "rgba(99, 102, 241, 0.9)";
      ctx.beginPath();

      const sliceWidth = width / buffer.length;
      buffer.forEach((value, i) => {
        const numericValue = typeof value === "number" ? value : value[0] ?? 0;
        const x = i * sliceWidth;
        const y = (1 - (numericValue + 1) / 2) * height;
        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });

      ctx.stroke();
      ctx.fillStyle = "rgba(59, 130, 246, 0.12)";
      ctx.fill();

      rafRef.current = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handlePlay = async () => {
    await Tone.start();
    Tone.Transport.position = 0;
    if (!Tone.Transport.state || Tone.Transport.state === "stopped") {
      Tone.Transport.start();
    }
    onPlay();
  };

  const handlePause = () => {
    Tone.Transport.pause();
  };

  const handleStop = () => {
    Tone.Transport.stop();
    Tone.Transport.position = 0;
    onStop();
  };

  const handleDownload = async () => {
    const output = outputRef.current;
    if (!output || isDownloading) return;

    const rawContext = Tone.getContext().rawContext as AudioContext;
    const streamDestination = rawContext.createMediaStreamDestination();
    const chunks: BlobPart[] = [];
    const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
      ? "audio/webm;codecs=opus"
      : "audio/webm";
    const recorder = new MediaRecorder(streamDestination.stream, { mimeType });
    const trackLengthSeconds = durations.reduce((sum, value) => sum + value, 0) * (60 / playerBpm) + 1.2;

    setIsDownloading(true);

    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunks.push(event.data);
      }
    };

    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: mimeType });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `melodymind-track-${Date.now()}.webm`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      output.disconnect(streamDestination);
      setIsDownloading(false);
      onStop();
    };

    await Tone.start();
    output.connect(streamDestination);
    Tone.Transport.stop();
    Tone.Transport.position = 0;
    recorder.start();
    Tone.Transport.start();

    window.setTimeout(() => {
      Tone.Transport.stop();
      Tone.Transport.position = 0;
      if (recorder.state !== "inactive") {
        recorder.stop();
      }
    }, trackLengthSeconds * 1000);
  };

  const handleMidiExport = () => {
    const track = new MidiWriter.Track();

    track.addTrackName("MelodyMind IQ Track");
    track.setTempo(playerBpm);
    track.addEvent(new MidiWriter.ProgramChangeEvent({ instrument: 88 }));
    notes.forEach((note, index) => {
      track.addEvent(
        new MidiWriter.NoteEvent({
          pitch: [note],
          duration: beatDurationToMidiDuration(durations[index] ?? 1),
          velocity: 62,
        }),
      );
    });

    const writer = new MidiWriter.Writer(track);
    const midiBytes = writer.buildFile();
    const midiBuffer = new ArrayBuffer(midiBytes.byteLength);

    new Uint8Array(midiBuffer).set(midiBytes);

    const blob = new Blob([midiBuffer], { type: "audio/midi" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "melodymind-track.mid";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-[32px] border border-slate-700/80 bg-slate-950/90 p-5 shadow-[0_30px_80px_rgba(15,23,42,0.4)]">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Synth player</p>
          <h3 className="mt-2 text-xl font-semibold text-slate-100">Uplifting synth melody</h3>
        </div>
        <div className="flex items-center gap-3 rounded-3xl bg-slate-900/90 px-4 py-3 text-sm text-slate-300">
          <span className="font-semibold text-slate-100">BPM</span>
          <span>{playerBpm}</span>
        </div>
      </div>

      <canvas ref={canvasRef} width={980} height={220} className="w-full rounded-[28px] border border-slate-700/70 bg-slate-900/80" />

      <div className="mt-5 space-y-4">
        <div className="rounded-3xl border border-slate-700/80 bg-slate-900/90 p-4">
          <label className="flex items-center gap-4 text-sm text-slate-300">
            <span className="font-semibold text-slate-100">Playback speed</span>
            <input
              type="range"
              min={60}
              max={180}
              value={playerBpm}
              onChange={(event) => setPlayerBpm(Number(event.target.value))}
              className="w-full accent-violet-400"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handlePlay}
            className="inline-flex items-center justify-center gap-2 rounded-3xl bg-violet-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-400"
          >
            <Play className="h-4 w-4" />
            Play
          </button>
          <button
            type="button"
            onClick={handlePause}
            className="inline-flex items-center justify-center gap-2 rounded-3xl bg-slate-900 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:bg-slate-800"
          >
            <Pause className="h-4 w-4" />
            Pause
          </button>
          <button
            type="button"
            onClick={handleStop}
            className="inline-flex items-center justify-center gap-2 rounded-3xl bg-slate-900 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:bg-slate-800"
          >
            <Square className="h-4 w-4" />
            Stop
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={isDownloading}
            className="inline-flex items-center justify-center gap-2 rounded-3xl bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isDownloading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            {isDownloading ? "Recording..." : "Download Track"}
          </button>
          <button
            type="button"
            onClick={handleMidiExport}
            className="inline-flex items-center justify-center gap-2 rounded-3xl bg-slate-100 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-white"
          >
            <Download className="h-4 w-4" />
            Export MIDI
          </button>
        </div>
      </div>
    </div>
  );
}

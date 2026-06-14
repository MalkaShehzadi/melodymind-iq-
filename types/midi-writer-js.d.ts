declare module "midi-writer-js" {
  type DurationValue = string | string[];

  interface Track {
    addTrackName(name: string): void;
    setTempo(bpm: number): void;
    addEvent(event: unknown): void;
  }

  interface Writer {
    buildFile(): Uint8Array;
  }

  const MidiWriter: {
    Track: new () => Track;
    ProgramChangeEvent: new (fields: { instrument: number }) => unknown;
    NoteEvent: new (fields: { pitch: string[]; duration: DurationValue; velocity?: number }) => unknown;
    Writer: new (track: Track | Track[]) => Writer;
  };

  export default MidiWriter;
}

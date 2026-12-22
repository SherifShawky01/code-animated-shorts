// Shape of public/<story>/timeline.json, written by prep.py.
export const W = 1080, H = 1920;
export type Word = { w: string; s: number; e: number };
export type Timeline = {
  title: string; fps: number; total: number; frames: number;
  scenes: { n: number; start: number; dur: number; voice: number; words: Word[] }[];
};

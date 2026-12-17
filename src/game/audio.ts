const SFX = [
  "vine-boom",
  "metal-pipe",
  "fart",
  "rizz",
  "hell-naw",
  "correct",
  "got-this",
  "whip",
  "bone-riff",
  "roblox-hi",
  "sus",
  "boy-what",
  "pluh",
  "chicken",
  "goofy",
  "hehe",
  "bone-crack",
  "cat-laugh",
] as const;

export type SfxId = (typeof SFX)[number];

export const MUSIC = {
  ambient: "/music/it-will-get-better.mp3",
  chase: "/music/pug-chase.mp3",
  happy: "/music/pug-happy.mp3",
} as const;

export type MusicId = keyof typeof MUSIC;

const buffers = new Map<string, AudioBuffer>();
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let musicGain: GainNode | null = null;
let sfxGain: GainNode | null = null;
let musicEl: HTMLAudioElement | null = null;
let musicKey: MusicId | "stop" | null = null;
let volume = 0.8;
let muted = false;

function curve(v: number) {
  return v * v;
}

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new AC({ latencyHint: "interactive" });
    master = ctx.createGain();
    musicGain = ctx.createGain();
    sfxGain = ctx.createGain();
    musicGain.connect(master);
    sfxGain.connect(master);
    master.connect(ctx.destination);
    master.gain.value = muted ? 0 : curve(volume);
    musicGain.gain.value = 0.55;
    sfxGain.gain.value = 0.95;
  }
  if (ctx.state === "suspended") void ctx.resume();
}

export function unlockAudio() {
  ensure();
}

export function setVolume(v: number) {
  volume = Math.min(1, Math.max(0, v));
  if (master && ctx) master.gain.setTargetAtTime(muted ? 0 : curve(volume), ctx.currentTime, 0.02);
  if (musicEl) musicEl.volume = muted ? 0 : volume;
}

export function setMuted(next: boolean) {
  muted = next;
  setVolume(volume);
}

export function isMuted() {
  return muted;
}

export async function loadSfx() {
  ensure();
  if (!ctx) return;
  await Promise.all(
    SFX.map(async (id) => {
      if (buffers.has(id)) return;
      try {
        const res = await fetch(`/sfx/${id}.mp3`);
        const raw = await res.arrayBuffer();
        const buf = await ctx!.decodeAudioData(raw.slice(0));
        buffers.set(id, buf);
      } catch {
        /* a missing clip should not sink the shift */
      }
    }),
  );
}

export function playSfx(id: string) {
  if (!ctx || !sfxGain || muted) return;
  const buf = buffers.get(id);
  if (!buf) return;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.connect(sfxGain);
  src.start();
  src.onended = () => src.disconnect();
}

export function playMusic(id: MusicId | "stop" | undefined) {
  if (!id) return;
  if (id === musicKey && id !== "stop" && musicEl && !musicEl.paused) return;
  musicKey = id;
  if (musicEl) {
    musicEl.pause();
    musicEl.remove();
    musicEl = null;
  }
  if (id === "stop") return;
  const el = new Audio(MUSIC[id]);
  el.loop = true;
  el.preload = "auto";
  el.dataset.score = id;
  el.style.display = "none";
  el.volume = muted ? 0 : volume;
  document.body.appendChild(el);
  musicEl = el;
  void el.play().catch(() => {
    el.dataset.blocked = "1";
  });
}

export function resumeMusic() {
  if (ctx && ctx.state === "suspended") void ctx.resume();
  if (musicEl && musicEl.paused && musicKey && musicKey !== "stop") void musicEl.play().catch(() => undefined);
}

export const FOLEY: { id: SfxId; name: string }[] = [
  { id: "vine-boom", name: "Vine Boom" },
  { id: "metal-pipe", name: "Metal Pipe Falling" },
  { id: "fart", name: "Fart" },
  { id: "boy-what", name: "Boy What the Hell Boy" },
  { id: "hell-naw", name: "Hell Naw" },
  { id: "rizz", name: "Rizz" },
  { id: "correct", name: "Correct" },
  { id: "got-this", name: "I Got This" },
  { id: "bone-riff", name: "Bad to the Bone" },
  { id: "roblox-hi", name: "Roblox Hi" },
  { id: "sus", name: "Sus" },
  { id: "chicken", name: "Chicken Scream" },
  { id: "goofy", name: "Goofy Laugh" },
  { id: "hehe", name: "HeHe HaHa" },
  { id: "cat-laugh", name: "Cat Laughing" },
  { id: "whip", name: "Whip" },
  { id: "pluh", name: "Pluh" },
  { id: "bone-crack", name: "Bone Crack" },
];

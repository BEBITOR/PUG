import { useEffect, useRef, useState } from "react";
import { Menu, Volume2, VolumeX } from "lucide-react";
import {
  FOLEY,
  isMuted,
  loadSfx,
  playMusic,
  playSfx,
  resumeMusic,
  setMuted,
  setVolume,
  unlockAudio,
} from "./audio";
import {
  CHAPTERS,
  EGGS,
  ITEM_LABELS,
  SCENES,
  type Beat,
  type ChapterCard,
  type Choice,
  type Node,
  type Run,
  type Save,
  freshRun,
  getNode,
  hotspots,
  introFor,
  loadSave,
  passwordRoute,
  sceneForGate,
  whoLabel,
  writeSave,
} from "./script";

const PUG: Record<string, string> = {
  blep: "/art/pug-blep.png",
  worry: "/art/pug-worry.png",
  smug: "/art/pug-smug.png",
  bark: "/art/pug-bark.png",
};

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function visibleChoices(node: Node, run: Run): Choice[] {
  return (node.choices ?? []).filter((c) => {
    if (c.ifFlag && !run.flags[c.ifFlag]) return false;
    if (c.unlessFlag && run.flags[c.unlessFlag]) return false;
    if (c.ifItem && !run.items[c.ifItem]) return false;
    if (c.ifTrust !== undefined && run.trust < c.ifTrust) return false;
    return true;
  });
}

function resolveScene(id: string, current: Run["scene"]): Run["scene"] {
  if (
    id === "c2-lobby" ||
    id === "c2-lobby-hub" ||
    id === "computer" ||
    id === "vending" ||
    id === "poster" ||
    id === "bell" ||
    id === "cola" ||
    id === "treat" ||
    id === "granola-buy" ||
    id === "mail" ||
    id === "pughack" ||
    id === "calendar" ||
    id === "snacks" ||
    id === "wrong" ||
    id === "wrongname" ||
    id === "marlowepass" ||
    id === "to-bay"
  ) {
    return "lobby";
  }
  if (
    id === "c2-intro" ||
    id === "c2-hub" ||
    id === "door" ||
    id === "sign" ||
    id === "light" ||
    id === "scratches" ||
    id === "headbutt"
  ) {
    return "studio";
  }
  if (id === "c5-intro" || id === "c5-hub" || id.startsWith("end-")) return "clearing";
  return sceneForGate(id, current);
}

export function Game() {
  const [save, setSave] = useState<Save>({ eggs: [], endings: [], cleared: [], volume: 0.8, muted: false });
  const [run, setRun] = useState<Run | null>(null);
  const [node, setNode] = useState<Node | null>(null);
  const [phase, setPhase] = useState<"talk" | "choices">("talk");
  const [titleMode, setTitleMode] = useState<"main" | "foley" | "dailies">("main");
  const [booting, setBooting] = useState(false);
  const [pass, setPass] = useState("");
  const [glitch, setGlitch] = useState(false);
  const runRef = useRef<Run | null>(null);
  const nodeRef = useRef<Node | null>(null);
  const saveRef = useRef(save);
  const skipRef = useRef(false);
  const reduceRef = useRef(false);
  runRef.current = run;
  nodeRef.current = node;
  saveRef.current = save;

  useEffect(() => {
    const loaded = loadSave();
    setSave(loaded);
    saveRef.current = loaded;
    setVolume(loaded.volume);
    setMuted(loaded.muted);
    reduceRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const onVis = () => {
      if (document.visibilityState === "visible") resumeMusic();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    if (!run?.shake) return;
    const t = window.setTimeout(() => setRun((r) => (r ? { ...r, shake: false } : r)), 450);
    return () => window.clearTimeout(t);
  }, [run?.shake]);

  useEffect(() => {
    if (!run?.toast) return;
    const t = window.setTimeout(() => setRun((r) => (r ? { ...r, toast: null } : r)), 2400);
    return () => window.clearTimeout(t);
  }, [run?.toast]);

  useEffect(() => {
    if (!run || !node || phase !== "talk") return;
    const current = node.beats[run.beat];
    if (!current) return;
    const full = current.text.length;
    if (reduceRef.current) {
      if (run.chars !== full) setRun((r) => (r ? { ...r, chars: full } : r));
      return;
    }
    let i = 0;
    skipRef.current = false;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      if (skipRef.current) return;
      if (now - last > 16) {
        last = now;
        i = Math.min(full, i + 2);
        setRun((r) => (r && r.nodeId === run.nodeId && r.beat === run.beat ? { ...r, chars: i } : r));
      }
      if (i < full && !skipRef.current) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run?.nodeId, run?.beat, phase, node]);

  function commitSave(next: Save) {
    saveRef.current = next;
    setSave(next);
    writeSave(next);
  }

  function applyBeat(base: Run, b: Beat): Run {
    const flags = { ...base.flags };
    const items = { ...base.items };
    let lights = base.lights;
    let scratches = base.scratches;
    let opi = base.opi;
    let tricks = base.tricks;
    if (b.flag === "light-tick") lights += 1;
    else if (b.flag === "scratch-tick") scratches += 1;
    else if (b.flag === "opi-tick") opi += 1;
    else if (b.flag === "trick-tick") tricks += 1;
    else if (b.flag) flags[b.flag] = true;
    if (b.item) {
      items[b.item] = true;
      flags[b.item] = true;
    }
    let toast: string | null = null;
    if (b.egg && !saveRef.current.eggs.includes(b.egg)) {
      const meta = EGGS.find((e) => e.id === b.egg);
      commitSave({ ...saveRef.current, eggs: [...saveRef.current.eggs, b.egg] });
      toast = meta ? `Egg — ${meta.name}` : "Egg";
    }
    if (b.sfx) playSfx(b.sfx);
    if (b.music) playMusic(b.music);
    return {
      ...base,
      flags,
      items,
      lights,
      scratches,
      opi,
      tricks,
      pets: base.pets + (b.pet ? 1 : 0),
      trust: clamp(base.trust + (b.trust ?? 0), 0, 6),
      danger: clamp(base.danger + (b.danger ?? 0), 0, 4),
      expr: b.expr ?? base.expr,
      marlowe: b.showMarlowe ?? base.marlowe,
      shake: !!b.shake,
      toast: toast ?? base.toast,
    };
  }

  function openNode(id: string, base: Run) {
    if (id === "open-foley") {
      const hub = getNode("c3-hub", base);
      setNode(hub);
      setRun({ ...base, nodeId: "c3-hub", foley: true, beat: 0, chars: hub.beats[0]?.text.length ?? 0 });
      setPhase(hub.beats.length === 0 ? "choices" : "choices");
      return;
    }
    let nextId = id;
    const preview = getNode(nextId, base);
    if (preview.retry && preview.retry !== "resume" && base.danger >= 3 && nextId.endsWith("-bad")) {
      nextId = "c4-rescue";
      base = { ...base, resume: preview.retry };
    }
    const built = nextId === id ? preview : getNode(nextId, base);
    const scene = resolveScene(nextId, base.scene);
    if (scene !== base.scene) {
      setGlitch(true);
      window.setTimeout(() => setGlitch(false), 420);
    }
    const first = built.beats[0];
    let nextRun: Run = {
      ...base,
      scene,
      nodeId: nextId,
      beat: 0,
      chars: 0,
      shake: false,
      card: null,
      foley: false,
      chasing: nextId.startsWith("c4") || base.chapter === 4,
    };
    if (first) nextRun = { ...applyBeat(nextRun, first), beat: 0, chars: 0, nodeId: nextId, scene };
    if (!first && built.next && !(built.choices && built.choices.length) && !built.finish && !built.ending) {
      openNode(built.next, { ...nextRun, scene });
      return;
    }
    if (reduceRef.current && first) nextRun.chars = first.text.length;
    skipRef.current = false;
    setNode(built);
    setRun(nextRun);
    setPhase(built.beats.length === 0 ? "choices" : "talk");
    setPass("");
  }

  function finishNode(built: Node, base: Run) {
    if (built.ending) {
      const endings = saveRef.current.endings.includes(built.ending)
        ? saveRef.current.endings
        : [...saveRef.current.endings, built.ending];
      const cleared = saveRef.current.cleared.includes(5) ? saveRef.current.cleared : [...saveRef.current.cleared, 5];
      commitSave({ ...saveRef.current, endings, cleared });
      setRun({ ...base, ending: built.ending, foley: false, menu: false });
      return;
    }
    if (built.finish) {
      const done = built.finish.done;
      const cleared = saveRef.current.cleared.includes(done) ? saveRef.current.cleared : [...saveRef.current.cleared, done];
      commitSave({ ...saveRef.current, cleared });
      setNode(null);
      setRun({ ...base, card: built.finish, nodeId: null });
      return;
    }
    if (built.retry) {
      const dest = built.retry === "resume" ? base.resume ?? "c4-g1" : built.retry;
      openNode(dest, base);
      return;
    }
    if (built.next) {
      openNode(built.next, base);
      return;
    }
    setPhase("choices");
  }

  function advance() {
    const current = runRef.current;
    const built = nodeRef.current;
    if (!current || !built || current.card || current.ending) return;
    const line = built.beats[current.beat];
    if (line && current.chars < line.text.length) {
      skipRef.current = true;
      setRun({ ...current, chars: line.text.length });
      return;
    }
    if (current.beat < built.beats.length - 1) {
      const index = current.beat + 1;
      const b = built.beats[index];
      let nextRun = applyBeat({ ...current, beat: index, chars: 0 }, b);
      nextRun = { ...nextRun, beat: index, chars: reduceRef.current ? b.text.length : 0 };
      skipRef.current = false;
      setRun(nextRun);
      setPhase("talk");
      return;
    }
    if (visibleChoices(built, current).length > 0) {
      setPhase("choices");
      return;
    }
    finishNode(built, current);
  }

  async function clockIn(chapter: number) {
    unlockAudio();
    setBooting(true);
    await loadSfx();
    setBooting(false);
    const kit = chapter > 1;
    const started = freshRun(chapter, kit);
    setTitleMode("main");
    openNode(introFor(chapter), started);
  }

  function continueChapter(card: ChapterCard) {
    unlockAudio();
    const current = runRef.current;
    if (!current) return;
    const started: Run = {
      ...current,
      chapter: card.next,
      scene: card.scene,
      card: null,
      ending: null,
      chasing: card.next === 4,
      marlowe: card.next >= 4 ? "horror" : "none",
      danger: card.next === 4 ? 0 : current.danger,
      nodeId: null,
    };
    openNode(introFor(card.next), started);
  }

  function onFoley(id: string) {
    unlockAudio();
    playSfx(id);
    const current = runRef.current;
    if (!current || current.flags.release || current.chapter < 3 || current.chapter > 3) return;
    const ritual = [...current.ritual, id].slice(-3);
    if (ritual.join(",") === "vine-boom,metal-pipe,fart") {
      openNode("c3-release", { ...current, ritual: [], foley: false });
      return;
    }
    setRun({ ...current, ritual, foley: true });
  }

  function abandon() {
    playMusic("stop");
    setRun(null);
    setNode(null);
    setTitleMode("main");
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      if (!runRef.current) return;
      if (e.key === "Escape") {
        setRun((r) => (r ? { ...r, menu: !r.menu, foley: false } : r));
        return;
      }
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        advance();
      }
      if (/^[1-9]$/.test(e.key) && nodeRef.current && runRef.current) {
        const list = visibleChoices(nodeRef.current, runRef.current);
        const choice = list[Number(e.key) - 1];
        if (choice && phase === "choices") openNode(choice.next, runRef.current);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase]);

  const chapterMeta = CHAPTERS[(run?.chapter ?? 1) - 1];
  const line = node?.beats[run?.beat ?? 0];
  const shown = line ? line.text.slice(0, run?.chars ?? 0) : "";
  const choices = run && node && phase === "choices" ? visibleChoices(node, run) : [];
  const spots = run && node && phase === "choices" ? hotspots(run, node) : [];
  const maxStart = Math.min(5, (save.cleared.length ? Math.max(...save.cleared) : 0) + 1);

  if (!run) {
    return (
      <main className="title">
        <div className="title-copy">
          <h1 className="sr">Like a Pug</h1>
          <p className="kicker">OPI Studios · a five-chapter night shift</p>
          <p className="lede">
            Pugalisiose is on payroll. Marlowe is the good one. It will get better. That is what he keeps saying.
          </p>
          <div className="row">
            <button className="btn primary" disabled={booting} onClick={() => void clockIn(1)}>
              {booting ? "Clocking in…" : "Clock in"}
            </button>
            <button className="btn" onClick={() => setTitleMode(titleMode === "foley" ? "main" : "foley")}>
              Foley closet
            </button>
            <button className="btn" onClick={() => setTitleMode(titleMode === "dailies" ? "main" : "dailies")}>
              Dailies
            </button>
          </div>
        </div>
        {titleMode !== "main" ? (
          <div className="overlay">
            <div className="panel">
              {titleMode === "foley" ? (
                <FoleyPanel
                  hint="The drawer works off-shift too. Nothing gets summoned. That's a work problem."
                  onPlay={(id) => {
                    unlockAudio();
                    void loadSfx().then(() => playSfx(id));
                  }}
                  onClose={() => setTitleMode("main")}
                />
              ) : (
                <>
                  <p className="kicker">Dailies</p>
                  <h2>What the night kept</h2>
                  <p className="lede">
                    Eggs {save.eggs.length}/{EGGS.length}. Endings {save.endings.length}/4. A cleared chapter can be run again with your pockets already full.
                  </p>
                  <div className="row">
                    {CHAPTERS.filter((c) => c.n <= maxStart).map((c) => (
                      <button key={c.n} className="btn" onClick={() => void clockIn(c.n)}>
                        {c.n}. {c.title}
                      </button>
                    ))}
                  </div>
                  <Journal eggs={save.eggs} />
                  <button className="btn" onClick={() => setTitleMode("main")}>
                    Back
                  </button>
                </>
              )}
            </div>
          </div>
        ) : null}
      </main>
    );
  }

  const scene = SCENES[run.scene];

  return (
    <main className="game">
      <header className="hud">
        <div className="hud-title">
          <strong>
            {chapterMeta.kicker} — {chapterMeta.title}
          </strong>
          <span>{scene.name}</span>
        </div>
        <div className="pips" aria-label="Trust">
          <span className="label">{run.chasing ? "Danger" : "Trust"}</span>
          {Array.from({ length: run.chasing ? 4 : 6 }, (_, i) => (
            <i
              key={i}
              className={run.chasing ? `pip bad${i < run.danger ? " on" : ""}` : `pip${i < run.trust ? " on" : ""}`}
            />
          ))}
        </div>
        <span className="chip">
          Eggs {save.eggs.length}/{EGGS.length}
        </span>
        <button
          className="icon-btn"
          aria-label={isMuted() ? "Unmute" : "Mute"}
          onClick={() => {
            const next = !save.muted;
            setMuted(next);
            commitSave({ ...save, muted: next });
          }}
        >
          {save.muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>
        <button className="icon-btn" aria-label="Menu" onClick={() => setRun({ ...run, menu: true, foley: false })}>
          <Menu size={18} />
        </button>
      </header>

      <div className="stage-wrap">
        <div
          className={`stage${run.shake ? " shake" : ""}${glitch ? " glitch" : ""}`}
          style={{ backgroundImage: `url(${scene.bg})` }}
        >
          <div className={`vignette${run.chasing ? " chase" : ""}`} />
          {run.marlowe === "far" ? <div className="lantern" /> : null}
          {run.marlowe === "horror" ? (
            <img className={`actor marlowe${run.chapter === 5 ? " sit" : ""}`} src="/art/gary.png" alt="" />
          ) : null}
          <img className={`actor pugs${run.chapter === 4 ? " side" : ""}`} src={PUG[run.expr]} alt="" />
          {spots.map((spot) => (
            <button
              key={spot.id}
              className="hotspot"
              style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
              onClick={() => openNode(spot.node, run)}
            >
              {spot.label}
            </button>
          ))}
          {run.toast ? <div className="toast">{run.toast}</div> : null}
          {run.card ? (
            <div className="card-screen">
              <div className="panel">
                <p className="kicker">Chapter {run.card.done} kept</p>
                <h2>{run.card.title}</h2>
                <p className="lede">{run.card.text}</p>
                <button className="btn primary" onClick={() => continueChapter(run.card as ChapterCard)}>
                  Continue
                </button>
              </div>
            </div>
          ) : null}
          {run.ending ? (
            <Ending
              kind={run.ending}
              onTitle={abandon}
              onRetry={() => {
                unlockAudio();
                openNode("c4-intro", { ...freshRun(4, true), trust: Math.max(run.trust, 4) });
              }}
            />
          ) : null}
        </div>

        <section className="dialogue" onClick={advance} aria-live="polite">
          {node?.objective && phase === "choices" ? <div className="objective">{node.objective}</div> : null}
          <div className="items">
            {ITEM_LABELS.filter((item) => run.items[item.id]).map((item) => (
              <span key={item.id} className="chip">
                {item.label}
              </span>
            ))}
          </div>
          {line ? (
            <>
              <div className="line-head">
                {line.who === "pugs" ? <img className="portrait" src={PUG[line.expr ?? run.expr]} alt="" /> : null}
                {line.who === "marlowe" && run.marlowe === "horror" ? (
                  <img className="portrait" src="/art/gary.png" alt="" />
                ) : null}
                <div className={`who ${line.who}`}>{whoLabel(line.who)}</div>
              </div>
              <p className="line">{shown}</p>
            </>
          ) : (
            <p className="line">The lot waits.</p>
          )}
          {phase === "choices" ? (
            <div className="choices" onClick={(e) => e.stopPropagation()}>
              {node?.input ? (
                <form
                  className="pass"
                  onSubmit={(e) => {
                    e.preventDefault();
                    unlockAudio();
                    openNode(passwordRoute(pass), run);
                  }}
                >
                  <input
                    aria-label="Password"
                    value={pass}
                    placeholder="Password"
                    onChange={(e) => setPass(e.target.value)}
                  />
                  <button className="btn primary" type="submit">
                    Enter
                  </button>
                </form>
              ) : null}
              {choices.map((choice, index) => (
                <button key={choice.label} className="choice" onClick={() => openNode(choice.next, run)}>
                  {index + 1}. {choice.label}
                </button>
              ))}
            </div>
          ) : (
            <div className="objective">Click to continue</div>
          )}
        </section>
      </div>

      {run.foley ? (
        <div className="overlay" onClick={(e) => e.stopPropagation()}>
          <div className="panel">
            <FoleyPanel
              hint={
                run.flags.script
                  ? "Cue sheet: BOOM. PIPE. APOLOGY. In that order, with nothing cute in between."
                  : "OPI foley. Real buttons. If you find the cue sheet, the order matters."
              }
              ritual={run.ritual}
              onPlay={onFoley}
              onClose={() => setRun({ ...run, foley: false })}
            />
          </div>
        </div>
      ) : null}

      {run.menu ? (
        <div className="overlay">
          <div className="panel">
            <p className="kicker">Hold, please</p>
            <h2>The booth</h2>
            <label>
              Volume
              <input
                className="slider"
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={save.volume}
                onChange={(e) => {
                  const volume = Number(e.target.value);
                  setVolume(volume);
                  commitSave({ ...save, volume });
                }}
              />
            </label>
            <div className="row">
              <button className="btn" onClick={() => setRun({ ...run, menu: false, foley: true })}>
                Foley closet
              </button>
              <button className="btn" onClick={() => setRun({ ...run, menu: false })}>
                Back to the shift
              </button>
              <button className="btn danger" onClick={abandon}>
                Abandon shift
              </button>
            </div>
            <Journal eggs={save.eggs} />
          </div>
        </div>
      ) : null}
    </main>
  );
}

function Journal({ eggs }: { eggs: string[] }) {
  return (
    <div className="journal">
      {EGGS.map((egg) => (
        <div key={egg.id}>
          <span>{eggs.includes(egg.id) ? egg.name : "Undeveloped"}</span>
          <em>{eggs.includes(egg.id) ? "printed" : egg.hint}</em>
        </div>
      ))}
    </div>
  );
}

function FoleyPanel({
  hint,
  ritual,
  onPlay,
  onClose,
}: {
  hint: string;
  ritual?: string[];
  onPlay: (id: string) => void;
  onClose: () => void;
}) {
  return (
    <>
      <p className="kicker">Foley closet</p>
      <h2>Buttons with opinions</h2>
      <p className="lede">{hint}</p>
      {ritual && ritual.length ? <p className="objective">Last cues: {ritual.join(" · ")}</p> : null}
      <div className="foley-grid">
        {FOLEY.map((sound) => (
          <button key={sound.id} onClick={() => onPlay(sound.id)}>
            {sound.name}
          </button>
        ))}
      </div>
      <p className="lede">
        Clips from{" "}
        <a href="https://online-soundboard.com/" target="_blank" rel="noreferrer">
          Soundboard Online
        </a>
        . The score is the night shift's own tape.
      </p>
      <button className="btn" onClick={onClose}>
        Close the drawer
      </button>
    </>
  );
}

function Ending({ kind, onTitle, onRetry }: { kind: NonNullable<Run["ending"]>; onTitle: () => void; onRetry: () => void }) {
  const copy = {
    happy: {
      kicker: "Coming, actually",
      title: "Clocked out",
      text: "Pugalisiose dances because the contract he invented five minutes ago demands it. Marlowe stays seated. The moon remains incorrectly filed. That is allowed.",
    },
    union: {
      kicker: "Local 2026",
      title: "Dental, finally",
      text: "Talent, intern, and night manager, all on the same page. The page is slightly chewed. The song keeps going anyway.",
    },
    pipe: {
      kicker: "One star",
      title: "Too much pipe",
      text: "Ugly, and still an ending. Pugalisiose insists the credits be happy. He wins that argument the way he wins most of them.",
    },
    hug: {
      kicker: "Coming never",
      title: "The kind with no door",
      text: "He was gentle. That was the whole trap. Pugalisiose is still in there with you, arguing with the wool.",
    },
  }[kind];
  return (
    <div className="card-screen">
      <div className="panel credits">
        <p className="kicker">{copy.kicker}</p>
        <h2>{copy.title}</h2>
        <p>{copy.text}</p>
        <p>Like a Pug · OPI Studios night shift</p>
        <p>Pugalisiose, every syllable. Marlowe, who tried.</p>
        <div className="row">
          {kind === "hug" ? (
            <button className="btn primary" onClick={onRetry}>
              Spit the hug out
            </button>
          ) : (
            <button className="btn primary" onClick={onTitle}>
              Back to the poster
            </button>
          )}
          {kind === "hug" ? (
            <button className="btn" onClick={onTitle}>
              Accept coming never
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export type Who = "night" | "pugs" | "marlowe" | "you" | "sign" | "tape" | "note";
export type Expr = "blep" | "worry" | "smug" | "bark";
export type SceneId = "forest" | "studio" | "lobby" | "bay" | "clearing";
export type MarloweMode = "none" | "far" | "horror";
export type MusicCue = "ambient" | "chase" | "happy" | "stop";

export type Beat = {
  who: Who;
  text: string;
  expr?: Expr;
  sfx?: string;
  music?: MusicCue;
  shake?: boolean;
  showMarlowe?: MarloweMode;
  egg?: string;
  flag?: string;
  item?: string;
  trust?: number;
  danger?: number;
  pet?: boolean;
};

export type Choice = {
  label: string;
  next: string;
  ifFlag?: string;
  unlessFlag?: string;
  ifItem?: string;
  ifTrust?: number;
};

export type ChapterCard = {
  done: number;
  title: string;
  text: string;
  next: number;
  scene: SceneId;
};

export type Node = {
  beats: Beat[];
  choices?: Choice[];
  next?: string;
  hub?: boolean;
  objective?: string;
  input?: boolean;
  finish?: ChapterCard;
  ending?: "happy" | "union" | "pipe" | "hug";
  retry?: string;
  rescue?: boolean;
};

export type Run = {
  chapter: number;
  scene: SceneId;
  nodeId: string | null;
  beat: number;
  chars: number;
  trust: number;
  danger: number;
  pets: number;
  tricks: number;
  lights: number;
  scratches: number;
  opi: number;
  flags: Record<string, boolean>;
  items: Record<string, boolean>;
  expr: Expr;
  marlowe: MarloweMode;
  shake: boolean;
  toast: string | null;
  ritual: string[];
  foley: boolean;
  menu: boolean;
  card: ChapterCard | null;
  ending: "happy" | "union" | "pipe" | "hug" | null;
  resume: string | null;
  chasing: boolean;
};

export type Save = {
  eggs: string[];
  endings: string[];
  cleared: number[];
  volume: number;
  muted: boolean;
};

export const EGGS: { id: string; name: string; hint: string }[] = [
  { id: "moon", name: "The Moon Blinked", hint: "Look up twice." },
  { id: "bush", name: "The Woods Have Opinions", hint: "Something in the undergrowth is judging you." },
  { id: "name", name: "Every Syllable", hint: "Say his name the long way." },
  { id: "dance", name: "Payroll Dance", hint: "Pet the talent until HR notices." },
  { id: "collar", name: "Return to Sender", hint: "Read what the tag actually says." },
  { id: "opi", name: "What the Sign Meant", hint: "Keep asking the marquee." },
  { id: "porch", name: "The Smile Was Late", hint: "The porch light has a limit." },
  { id: "scratches", name: "Release Date", hint: "Read the doorframe until it changes its mind." },
  { id: "mail", name: "Don't Take the Hug", hint: "The computer wants the star's full name." },
  { id: "poster", name: "Likeness", hint: "The lobby already printed tonight." },
  { id: "foley", name: "Boom. Pipe. Apology.", hint: "The cue sheet is an order of operations." },
  { id: "namesake", name: "One Marlowe Is Enough", hint: "Offer the pug a worse name." },
];

export const CHAPTERS = [
  { n: 1, kicker: "Chapter One", title: "The Nice One", scene: "forest" as SceneId },
  { n: 2, kicker: "Chapter Two", title: "Coming 2026", scene: "studio" as SceneId },
  { n: 3, kicker: "Chapter Three", title: "It Will Get Better", scene: "bay" as SceneId },
  { n: 4, kicker: "Chapter Four", title: "Don't Let Go", scene: "bay" as SceneId },
  { n: 5, kicker: "Chapter Five", title: "The Dailies", scene: "clearing" as SceneId },
];

export const SCENES: Record<SceneId, { bg: string; name: string }> = {
  forest: { bg: "/art/bg-forest.jpg", name: "The tree line" },
  studio: { bg: "/art/bg-studio.jpg", name: "OPI lot" },
  lobby: { bg: "/art/bg-lobby.jpg", name: "Reception" },
  bay: { bg: "/art/bg-bay.jpg", name: "Bay three" },
  clearing: { bg: "/art/bg-clearing.jpg", name: "The last set" },
};

const WHO_LABEL: Record<Who, string> = {
  night: "Night shift",
  pugs: "Pugalisiose",
  marlowe: "Marlowe",
  you: "You",
  sign: "The sign",
  tape: "The reel",
  note: "Cue sheet",
};

export function whoLabel(who: Who) {
  return WHO_LABEL[who];
}

export function freshRun(chapter = 1, kit = false): Run {
  const items: Record<string, boolean> = {};
  const flags: Record<string, boolean> = {};
  if (kit) {
    items.badge = true;
    items.ball = true;
    items.treat = true;
    items.reel = true;
    items.release = true;
    flags.who = true;
    flags.script = true;
    flags.mail = true;
  }
  const meta = CHAPTERS[chapter - 1] ?? CHAPTERS[0];
  return {
    chapter,
    scene: meta.scene,
    nodeId: null,
    beat: 0,
    chars: 0,
    trust: kit ? 4 : 0,
    danger: 0,
    pets: 0,
    tricks: 0,
    lights: 0,
    scratches: 0,
    opi: 0,
    flags,
    items,
    expr: "blep",
    marlowe: chapter >= 4 ? "horror" : chapter === 1 ? "far" : "none",
    shake: false,
    toast: null,
    ritual: [],
    foley: false,
    menu: false,
    card: null,
    ending: null,
    resume: null,
    chasing: chapter === 4,
  };
}

export function loadSave(): Save {
  try {
    const raw = localStorage.getItem("like-a-pug-v1");
    if (!raw) return { eggs: [], endings: [], cleared: [], volume: 0.8, muted: false };
    const parsed = JSON.parse(raw) as Save;
    return {
      eggs: parsed.eggs ?? [],
      endings: parsed.endings ?? [],
      cleared: parsed.cleared ?? [],
      volume: typeof parsed.volume === "number" ? parsed.volume : 0.8,
      muted: !!parsed.muted,
    };
  } catch {
    return { eggs: [], endings: [], cleared: [], volume: 0.8, muted: false };
  }
}

export function writeSave(save: Save) {
  localStorage.setItem("like-a-pug-v1", JSON.stringify(save));
}

function beat(partial: Beat): Beat {
  return partial;
}

const PET_LINES = [
  "He leans his whole job description into your hand. The collar tag ticks like a clock that only knows one hour.",
  "His tail does a full rotation. OSHA would not approve. Marlowe, somewhere, says 'good boy' like a benediction.",
  "He makes the sound of a tiny motor that pays rent.",
  "You have pet the intern. The moon files this under unclassified affection.",
  "He is purring. Pugs do not purr. You both agree not to tell the studio.",
  "Sixth pet. He looks at you like you might be the good part of the movie.",
  "Seventh. He stands up, squares his extremely short shoulders, and the night shift becomes a music video.",
];

export function hotspots(run: Run, node: Node | null): { id: string; label: string; x: number; y: number; node: string }[] {
  if (!node?.hub) return [];
  if (run.chapter === 1) {
    return [
      { id: "pugs", label: "Pugalisiose", x: 50, y: 72, node: "pug" },
      { id: "moon", label: "Moon", x: 30, y: 18, node: "moon" },
      { id: "bush", label: "Bush", x: 16, y: 74, node: "bush" },
      { id: "lantern", label: "Lantern", x: 66, y: 46, node: "c1-lantern" },
    ];
  }
  if (run.chapter === 2 && run.scene === "studio") {
    return [
      { id: "pugs", label: "Pugalisiose", x: 34, y: 74, node: "pug" },
      { id: "sign", label: "The sign", x: 48, y: 24, node: "sign" },
      { id: "light", label: "Porch light", x: 68, y: 42, node: "light" },
      { id: "scratches", label: "Scratches", x: 24, y: 68, node: "scratches" },
      { id: "door", label: "Door", x: 50, y: 62, node: "door" },
    ];
  }
  if (run.chapter === 2 && run.scene === "lobby") {
    return [
      { id: "pugs", label: "Pugalisiose", x: 62, y: 76, node: "pug" },
      { id: "computer", label: "Computer", x: 36, y: 60, node: "computer" },
      { id: "vend", label: "Vending", x: 80, y: 58, node: "vending" },
      { id: "poster", label: "Poster", x: 18, y: 36, node: "poster" },
      { id: "bell", label: "Bell", x: 48, y: 72, node: "bell" },
    ];
  }
  if (run.chapter === 3) {
    return [
      { id: "pugs", label: "Pugalisiose", x: 58, y: 74, node: "pug" },
      { id: "monitors", label: "Monitors", x: 40, y: 46, node: "watch" },
      { id: "script", label: "Script", x: 22, y: 66, node: "script" },
      { id: "chair", label: "Chair", x: 52, y: 70, node: "chair" },
      { id: "drawer", label: "Foley drawer", x: 76, y: 64, node: "drawer" },
    ];
  }
  if (run.chapter === 5) {
    return [{ id: "pugs", label: "Pugalisiose", x: 46, y: 74, node: "pug" }];
  }
  return [];
}

export function passwordRoute(raw: string): string {
  const t = raw.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
  if (t === "pugalisiose") return "mail";
  if (t === "2026") return "calendar";
  if (t === "treats" || t === "treat" || t === "kibble") return "snacks";
  if (t === "pug" || t === "pugs" || t === "biscuit") return "wrongname";
  if (t === "marlowe") return "marlowepass";
  return "wrong";
}

export function getNode(id: string, run: Run): Node {
  const seen = (hub: string) => run.flags[`${hub}-seen`];
  const idle = (hub: string, line: Beat, rest: Omit<Node, "beats">): Node => ({
    ...rest,
    beats: seen(hub) ? [] : [{ ...line, flag: `${hub}-seen` }],
  });

  switch (id) {
    case "c1-intro":
      return {
        beats: [
          beat({
            who: "night",
            text: "The listing said emotional support intern. It did not say for whom. It said wear black, bring nothing with a heartbeat, and do not look up.",
          }),
          beat({
            who: "night",
            text: "You looked up. The moon is doing paperwork. Under it, a lantern hangs at a height that suggests the person holding it is being polite about how tall he is.",
            showMarlowe: "far",
          }),
          beat({
            who: "pugs",
            expr: "blep",
            sfx: "roblox-hi",
            text: "Hi. Before the building, before the tall man, before your tragic employment: my name is Pugalisiose. All of it. The extra letters are on payroll.",
            trust: 1,
          }),
          beat({
            who: "pugs",
            expr: "smug",
            text: "If you shorten it, a lawyer appears. The lawyer is me. I am very short and extremely licensed.",
          }),
          beat({
            who: "marlowe",
            sfx: "hehe",
            text: "You're the intern. Good. I'm Marlowe. I do the nights, so the nights don't do you. He already likes you. That's the only audition that matters.",
          }),
          beat({
            who: "pugs",
            text: "He gave me a peppermint. I am not cheap. I am reasonably priced. Also, he said the word hold, and I would like that entered into the record.",
          }),
        ],
        next: "c1-hub",
      };

    case "c1-hub":
      return idle(
        "c1-hub",
        beat({
          who: "pugs",
          expr: "blep",
          text: "I'm here. The lantern is here. Your job is the third uncomfortable object. We can start whenever you stop looking like a person who read the listing.",
        }),
        {
          hub: true,
          objective: "Learn his name, then take the shift",
          choices: [
            { label: "Who are you, exactly?", next: "c1-who", unlessFlag: "who" },
            { label: "Say his name properly", next: "c1-name", ifFlag: "who", unlessFlag: "name-said" },
            { label: "Ask about the man with the lantern", next: "c1-lantern" },
            { label: "I'll take the shift", next: "c1-accept" },
          ],
        },
      );

    case "c1-who":
      return {
        beats: [
          beat({
            who: "pugs",
            expr: "bark",
            text: "Pugalisiose. Poo-gah-lee-see-ohs. I sit on important documents so they feel loved. I am the star of a movie that is always coming and never arriving.",
            flag: "who",
            trust: 1,
          }),
          beat({
            who: "pugs",
            expr: "smug",
            text: "I was also sitting on your job. He stands up. A laminate badge was keeping him warm. INTERN. Species: unspecified.",
            item: "badge",
          }),
          beat({
            who: "marlowe",
            text: "Keep the badge. Doors here like to feel chosen. I'll walk ahead. If I get too far, follow the lantern, not the trees.",
          }),
        ],
        next: "c1-hub",
      };

    case "c1-name":
      return {
        beats: [
          beat({ who: "you", text: "Pugalisiose." }),
          beat({
            who: "pugs",
            expr: "bark",
            sfx: "correct",
            text: "Correct. You may live. Tell the others. There are no others. Tell the moon.",
            flag: "name-said",
            egg: "name",
            trust: 1,
          }),
        ],
        next: "c1-hub",
      };

    case "c1-lantern":
      return {
        beats: [
          beat({
            who: "marlowe",
            text: "I'm the night manager. I file the moon. I am bad at it. It is still up there, which is my review, honestly. I don't bite. I hold.",
            showMarlowe: "far",
          }),
          beat({
            who: "marlowe",
            text: "Holding is how you keep a good moment from wandering off. It will get better once we're inside. That isn't a slogan. That's the job.",
          }),
          beat({
            who: "pugs",
            expr: "worry",
            text: "Write down the nice part if you want. Write down the hold part because I asked you to. Those are different sentences.",
            flag: "heard-hold",
          }),
        ],
        next: "c1-hub",
      };

    case "c1-accept":
      if (!run.flags.who) {
        return {
          beats: [
            beat({
              who: "pugs",
              expr: "smug",
              text: "Introductions, then buildings. I have a union and also a face. The face is doing a lot of work right now.",
            }),
          ],
          next: "c1-hub",
        };
      }
      return {
        beats: [
          beat({
            who: "marlowe",
            text: "Then it's official. Stay where I can see you. Both of you. It will get better inside. I promise with my whole height.",
          }),
          beat({
            who: "night",
            text: "He says it like a lullaby and like a schedule. Pugalisiose walks at your ankle, which is as close as he gets to a contract signature.",
          }),
        ],
        finish: {
          done: 1,
          title: "Coming 2026",
          text: "Marlowe holds the door like a gentleman. The door, somehow, holds its breath.",
          next: 2,
          scene: "studio",
        },
      };

    case "moon":
      if (run.flags.moon1) {
        return {
          beats: [
            beat({
              who: "night",
              text: "The moon blinks. You blink second. This is now a contest you are losing, and Marlowe, gently, does not help.",
              egg: "moon",
              sfx: "sus",
            }),
          ],
          next: run.chapter === 1 ? "c1-hub" : "c2-hub",
        };
      }
      return {
        beats: [
          beat({
            who: "night",
            text: "The moon is being filed. Badly. A lantern-warm fingerprint sits on the dark beside it, like someone tried to put the sky in a folder.",
            flag: "moon1",
          }),
        ],
        next: "c1-hub",
      };

    case "bush":
      if (run.flags.bush) {
        return {
          beats: [beat({ who: "pugs", text: "The bush has said its piece. We respect the bush." })],
          next: "c1-hub",
        };
      }
      return {
        beats: [
          beat({
            who: "night",
            text: "You investigate the bush like a professional. The bush answers in the only language the night shift respects.",
            sfx: "fart",
            shake: true,
            egg: "bush",
            flag: "bush",
            item: "ball",
          }),
          beat({
            who: "pugs",
            expr: "smug",
            text: "A tennis ball rolls out. Historic. Damp. I am not fetching that unless the plot demands it, and even then I will complain.",
          }),
        ],
        next: "c1-hub",
      };

    case "pug":
      return pugMenu(run);
    case "pet":
      return petNode(run);
    case "speak":
      return {
        beats: [
          beat({ who: "you", text: "Speak." }),
          beat({
            who: "pugs",
            expr: "bark",
            sfx: "roblox-hi",
            text: "Hi. That was my indoor voice. My outdoor voice is a lawsuit.",
            trust: 1,
          }),
        ],
        next: hubReturn(run),
      };
    case "trick":
      return trickNode(run);
    case "collar":
      return {
        beats: [
          beat({
            who: "night",
            text: "The tag reads: IF LOST, RETURN TO THE TREES. IF FOUND, YOU ARE THE ONE WHO IS LOST.",
            egg: "collar",
            flag: "collar-read",
          }),
          beat({
            who: "pugs",
            expr: "worry",
            text: "He wrote it. His handwriting is mostly branches. I kept it because the tag is shiny and because I wanted a witness.",
          }),
        ],
        next: hubReturn(run),
      };
    case "namesake":
      return {
        beats: [
          beat({ who: "you", text: "What if we called you Marlowe? Just to see." }),
          beat({
            who: "pugs",
            expr: "worry",
            sfx: "vine-boom",
            shake: true,
            text: "Absolutely not. There is already one of him, and he is shaped like a problem.",
            egg: "namesake",
            flag: "namesake",
          }),
          beat({
            who: "marlowe",
            text: "I can share. I don't mind sharing a name. Sharing is a kind of hold.",
            showMarlowe: run.chapter >= 4 ? "horror" : "far",
          }),
          beat({
            who: "pugs",
            text: "He puts one paw on your shoe. In pug, that means no, and also please don't be funny right now.",
          }),
        ],
        next: hubReturn(run),
      };
    case "granola":
      return {
        beats: [
          beat({
            who: "pugs",
            expr: "bark",
            sfx: "fart",
            shake: true,
            text: "Future-you was right. This is a mistake. I am now a philosopher. The chair in bay three knows more than the granola. Sit in it later. Not now. Now I regret.",
            flag: "granola-eaten",
            trust: 1,
          }),
        ],
        next: hubReturn(run),
      };

    case "c2-intro":
      return {
        beats: [
          beat({
            who: "night",
            text: "OPI Studios. The marquee is blank on purpose. The purpose is polite. Pines crowd the concrete like they want the lot back.",
            showMarlowe: "none",
          }),
          beat({
            who: "marlowe",
            text: "Our Picture, Indefinitely. That's what I tell guests. The sign used to talk too much. I asked it to rest.",
          }),
          beat({
            who: "pugs",
            expr: "smug",
            text: "The sign used to tell the truth. Truth is terrible for marquee sales. I did a pilot here. It was just me, breathing. They said it was too grounded.",
          }),
          beat({
            who: "night",
            text: "One porch light. Marlowe walks under it and ducks, which is kind, because the light was not installed for his height and he knows it.",
          }),
        ],
        next: "c2-hub",
      };

    case "c2-hub":
      if (run.scene === "lobby") return getNode("c2-lobby-hub", run);
      return idle(
        "c2-hub",
        beat({
          who: "marlowe",
          text: "The door will open. I want you to feel useful when it does. Look around. Just don't believe everything the paint remembers.",
        }),
        {
          hub: true,
          objective: "Get inside the studio",
          choices: [
            { label: "Try the door", next: "door" },
            { label: "Ask what OPI really means", next: "sign" },
          ],
        },
      );

    case "sign": {
      const meanings = [
        {
          sign: "Our Picture, Indefinitely. That's the kind version. I had it printed on a napkin once.",
          who: "marlowe" as Who,
        },
        {
          sign: "Obviously Pugalisiose Inside. I accept this. I would like royalties and a taller water bowl.",
          who: "pugs" as Who,
        },
        {
          sign: "Overtime, Probably Indefinite. The crew wrote that one. They were not wrong. They were also not invited back.",
          who: "night" as Who,
        },
        {
          sign: "Oh. Please. Intervene. There. Intern orientation is complete. You're welcome.",
          who: "pugs" as Who,
        },
      ];
      const i = Math.min(run.opi, meanings.length - 1);
      const last = run.opi >= 3;
      return {
        beats: [
          beat({
            who: "sign",
            text: meanings[i].sign,
            egg: last ? "opi" : undefined,
            flag: "opi-tick",
          }),
          beat({ who: meanings[i].who, text: last ? "Marlowe is quiet in the way a kind man is quiet when the building snitches." : "The letters don't move. The meaning does. Ask it again." }),
        ],
        next: "c2-hub",
      };
    }

    case "light": {
      if (run.flags["porch-done"]) {
        return {
          beats: [beat({ who: "marlowe", text: "The light stays on. He stays just outside it, practicing being a normal height. It is not going well, but he is trying, which is the nice part and also the problem." })],
          next: "c2-hub",
        };
      }
      const n = run.lights;
      if (n >= 7) {
        return {
          beats: [
            beat({
              who: "night",
              text: "On the eighth flick, he steps fully into the porch light and waves. There is too much arm. The smile arrives a half-second late, like it had to come from somewhere else.",
              showMarlowe: "horror",
              sfx: "vine-boom",
              shake: true,
              egg: "porch",
              flag: "porch-done",
            }),
            beat({
              who: "marlowe",
              text: "Sorry. The arm is longer in this weather. I'm still me. I'm the good one. Leave the light on. I like to be seen.",
              showMarlowe: "none",
            }),
          ],
          next: "c2-hub",
        };
      }
      const lines = [
        "The bulb hums. Marlowe, softly: leave it. I like to be seen.",
        "It flickers like it's thinking about telling on someone.",
        "Moths commit to it. You understand them more than you'd like.",
        "The light paints Marlowe's coat and then gives up around the wrists.",
        "Pugalisiose squints. 'That's not a lighting package. That's a warning label.'",
        "You flick it again. Somewhere inside, a speaker coughs.",
        "One more and the lot feels like a stage that knows its cue.",
      ];
      return {
        beats: [beat({ who: "night", text: lines[n] ?? lines[0], flag: "light-tick" })],
        next: "c2-hub",
      };
    }

    case "scratches": {
      if (run.flags["scratches-done"]) {
        return {
          beats: [beat({ who: "pugs", expr: "worry", text: "You already read it. Don't let him hold you. I am right here, being extremely holdable, and the answer is still no." })],
          next: "c2-hub",
        };
      }
      const n = run.scratches;
      const lines = [
        "COMING 2026, scratched so hard the paint gave up.",
        "The year rubs off under your thumb. Under it: IT CAME.",
        "Under that, smaller, like someone wrote it while being walked backward: DON'T LET HIM HOLD YOU.",
      ];
      const last = n >= 2;
      return {
        beats: [
          beat({
            who: "sign",
            text: lines[Math.min(n, 2)],
            egg: last ? "scratches" : undefined,
            flag: last ? "scratches-done" : "scratch-tick",
          }),
          beat({
            who: "marlowe",
            text: last
              ? "Old crew. They wrote on everything when a scene didn't go their way. Come inside. It's warmer, and the posters are accurate."
              : "You can keep reading. I'd rather you didn't. Not because it's frightening. Because it's rude to the movie.",
          }),
        ],
        next: "c2-hub",
      };
    }

    case "door":
      if (run.flags.inside) {
        return { beats: [], next: "c2-lobby-hub" };
      }
      if (run.items.badge || run.flags.headbutt) {
        return {
          beats: [
            beat({
              who: "night",
              text: run.items.badge
                ? "The badge works. The lock sounds personally disappointed, which is the nicest a lock has ever been to you."
                : "The door remembers the headbutt and decides not to argue with labor.",
              flag: "inside",
            }),
          ],
          next: "c2-lobby",
        };
      }
      return {
        beats: [
          beat({
            who: "marlowe",
            text: "I have a key. I want this to be your door, though. The badge will do it. Or he will negotiate. He negotiates with his skull. It's union-approved.",
          }),
        ],
        choices: [
          { label: "Let Pugalisiose negotiate", next: "headbutt" },
          { label: "Not yet", next: "c2-hub" },
        ],
      };

    case "headbutt":
      return {
        beats: [
          beat({ who: "pugs", expr: "bark", sfx: "got-this", text: "I got this." }),
          beat({
            who: "night",
            sfx: "whip",
            shake: true,
            text: "He headbutts the crash bar. The door opens out of respect, or concussion. Marlowe claps, once, delighted, like this was the movie.",
            flag: "headbutt",
          }),
        ],
        next: "door",
      };

    case "c2-lobby":
      return {
        beats: [
          beat({
            who: "night",
            text: "Reception remembers better films. The carpet is a eulogy. The vending machine remembers nothing, which is why it still works.",
          }),
          beat({
            who: "marlowe",
            text: "Bay three needs the reel from that computer. The password is a paw and a name. I shouldn't have said name. Forget I said name.",
          }),
          beat({
            who: "pugs",
            expr: "smug",
            text: "He shouldn't have said name. I am going to sit very close to the keyboard, in case the keyboard gets lonely.",
          }),
        ],
        next: "c2-lobby-hub",
      };

    case "c2-lobby-hub":
      return idle(
        "c2-lobby-hub",
        beat({
          who: "pugs",
          text: "Reel's in the computer. Snacks are a side quest. The poster is a legal issue. I can multitask. I have four legs and one agenda.",
        }),
        {
          hub: true,
          objective: run.flags.reel ? "Take the reel to bay three" : "Print the reel",
          choices: [
            { label: "Use the computer", next: "computer", unlessFlag: "reel" },
            { label: "Take the reel to the bay", next: "to-bay", ifFlag: "reel" },
          ],
        },
      );

    case "computer":
      return {
        hub: true,
        input: true,
        objective: "Password",
        beats: [
          beat({
            who: "note",
            text: "CRT glow. One hint, taped by a paw: EVERY LETTER OF THE STAR. Under it, smaller: if you type a nickname I will call HR, and HR is the dog.",
          }),
        ],
        choices: [
          { label: "Let him sit on the keys", next: "pughack", unlessFlag: "reel" },
          { label: "Step away", next: "c2-lobby-hub" },
        ],
      };

    case "mail":
      return {
        beats: [
          beat({
            who: "note",
            sfx: "correct",
            text: "ACCESS. One email, three years stale, from a producer who never clocked out. Subject: read this standing up.",
            flag: "mail",
            egg: "mail",
            item: "reel",
          }),
          beat({
            who: "note",
            text: "If he offers a hug at the end of the shift, do not take it. Hugs are how the building keeps people. The reel is in the drawer you just opened. It will get better is the line he uses when he wants you seated.",
          }),
          beat({
            who: "pugs",
            expr: "worry",
            text: "See? I am not being dramatic. I am being archived.",
          }),
        ],
        next: "c2-lobby-hub",
      };

    case "pughack":
      return {
        beats: [
          beat({
            who: "pugs",
            expr: "bark",
            sfx: "correct",
            text: "He sits on the keyboard with professional weight. The password is his name because of course it is. The email still opens. Dignity is a later problem.",
            flag: "mail",
            egg: "mail",
            item: "reel",
          }),
          beat({
            who: "note",
            text: "If he offers a hug at the end of the shift, do not take it. Hugs are how the building keeps people. It will get better is the line he uses when he wants you seated.",
          }),
        ],
        next: "c2-lobby-hub",
      };

    case "calendar":
      return {
        beats: [
          beat({
            who: "note",
            sfx: "correct",
            text: "A calendar hold from marlowe@opi.studio. Title: do not attend. Notes: I will be there anyway. Please bring the small loud one. He knows the way out even when I don't.",
            egg: "calendar",
          }),
        ],
        next: "computer",
      };

    case "snacks":
      return {
        beats: [
          beat({
            who: "note",
            sfx: "pluh",
            text: "SNACK BUDGET UNLOCKED: zero dollars. The vending machine takes vibes, regret, and exact change it will not give back.",
          }),
        ],
        next: "computer",
      };

    case "wrongname":
      return {
        beats: [
          beat({
            who: "note",
            sfx: "hell-naw",
            text: "That is not his name. The computer knows. The computer is a lawyer now. Pugalisiose looks vindicated and also a little smug about the hardware.",
          }),
        ],
        next: "computer",
      };

    case "marlowepass":
      return {
        beats: [
          beat({
            who: "note",
            sfx: "hehe",
            text: "Nice try. The night manager's password is just the word sorry, seventeen times, and you are not typing all of that.",
          }),
        ],
        next: "computer",
      };

    case "wrong":
      return {
        beats: [
          beat({
            who: "note",
            sfx: "hell-naw",
            shake: true,
            text: "ACCESS DENIED. The computer sounds personally hurt. Marlowe, from the doorway, pretends he didn't hope you'd fail.",
          }),
        ],
        next: "computer",
      };

    case "vending":
      return {
        beats: [beat({ who: "night", text: "Three buttons. All of them hum. None of them promise food so much as a bit." })],
        choices: [
          { label: "Kibble Cola", next: "cola" },
          { label: "Existential treat", next: "treat", unlessFlag: "got-treat" },
          { label: "Granola", next: "granola-buy", unlessFlag: "got-granola" },
          { label: "Enough snacks", next: "c2-lobby-hub" },
        ],
      };

    case "cola":
      return {
        beats: [
          beat({
            who: "pugs",
            sfx: "pluh",
            text: "It tastes like a dare someone lost. I am going to remember this flavor during a crisis. Unfortunately.",
          }),
        ],
        next: "vending",
      };

    case "treat":
      return {
        beats: [
          beat({
            who: "night",
            text: "The wrapper says FOR LATER, OR FOR TALLER. It is warm, which snacks should not be, unless they have been held.",
            item: "treat",
            flag: "got-treat",
          }),
        ],
        next: "vending",
      };

    case "granola-buy":
      return {
        beats: [
          beat({
            who: "pugs",
            text: "Future-you mentioned granola in a dream I haven't had yet. Take it. Do not give it to me unless you want philosophy.",
            item: "granola",
            flag: "got-granola",
          }),
        ],
        next: "vending",
      };

    case "poster":
      return {
        beats: [
          beat({
            who: "night",
            text: "The poster is this exact night, already printed. Pugalisiose is in it. The tall shape is in it. You are not. Yet. COMING 2026, in a handwriting that tried very hard.",
            egg: "poster",
          }),
          beat({
            who: "pugs",
            expr: "smug",
            text: "I negotiated likeness. He signed with a stick. Legal has not seen this. Legal is also coming 2026.",
          }),
          beat({
            who: "marlowe",
            text: "It's a good poster. You look like you belong on it. I can make room. I'm good at making room in pictures.",
          }),
        ],
        next: "c2-lobby-hub",
      };

    case "bell":
      return {
        beats: [
          beat({
            who: "night",
            sfx: "boy-what",
            shake: true,
            text: "The reception speaker wakes up offended. A voice, not Marlowe's, wants to know what the hell you think a bell is for.",
          }),
          beat({
            who: "marlowe",
            text: "That was the old greeter. I had him turned down. I am the greeter now. I do it more gently. Gentleness is the upgrade.",
          }),
        ],
        next: "c2-lobby-hub",
      };

    case "to-bay":
      return {
        beats: [
          beat({
            who: "marlowe",
            text: "Bay three. I'll put the good song on. You should sit for the good song. Sitting is how the ending stays.",
          }),
          beat({
            who: "pugs",
            expr: "worry",
            text: "If I end up in his lap, pull me off. Even if the song is pretty. Especially if the song is pretty.",
          }),
        ],
        finish: {
          done: 2,
          title: "It Will Get Better",
          text: "The reel is warm. The song is cued. Pugalisiose does not want a lap.",
          next: 3,
          scene: "bay",
        },
      };

    case "c3-intro":
      return {
        beats: [
          beat({
            who: "tape",
            music: "ambient",
            text: "LIKE A PUG. Rated PG, for Pugalisiose, and for the hands that keep him in frame. Coming 2026. Side effects include employment.",
            sfx: "rizz",
          }),
          beat({
            who: "night",
            text: "The monitors fill with him. Happy. Tongue out. A song starts, and it is embarrassingly beautiful. It believes itself. It will get better. It will get better.",
          }),
          beat({
            who: "marlowe",
            text: "This is the part I stay for. Watch his face. If I hold him right here, the smile doesn't have to end. I am very careful. Ask anyone. Ask the ones who stayed.",
          }),
          beat({
            who: "pugs",
            expr: "worry",
            text: "I am smiling because a treat was good. Not because of the hands. The hands are not in my contract. The song does not get to vote.",
          }),
          beat({
            who: "night",
            text: "On the last monitor, for a single frame, the hands are too long. The song covers it. The song is very good at covering.",
            sfx: "hell-naw",
          }),
        ],
        next: "c3-hub",
      };

    case "c3-hub":
      return idle(
        "c3-hub",
        beat({
          who: "pugs",
          expr: "worry",
          text: "Pretty song. Bad hands. If you need a plan, the plan is in the drawer and under the chair and also in your pockets. I believe in pockets.",
        }),
        {
          hub: true,
          objective: "Finish the take, or find a way to cut it",
          choices: [
            { label: "That's a cut", next: "cut" },
            { label: "Say the line with him", next: "say-line", unlessFlag: "said-it" },
          ],
        },
      );

    case "watch":
    case "say-line":
      return {
        beats: [
          beat({
            who: "marlowe",
            text: "It will get better. Say it with me, if you want. It helps the take. It helps me. Those can be the same thing.",
          }),
          beat({
            who: "you",
            text: "It will get better.",
            flag: "said-it",
          }),
          beat({
            who: "pugs",
            expr: "worry",
            text: "Don't hand him sentences. He laminates them. I just watched him laminate a whole song.",
          }),
        ],
        next: "c3-hub",
      };

    case "script":
      return {
        beats: [
          beat({
            who: "note",
            text: "A cue sheet, underlined like a threat. Three words: BOOM. PIPE. APOLOGY. Under that, a play. Tonight's line is numbered. I am the good one.",
            flag: "script",
          }),
          beat({
            who: "pugs",
            text: "Foley is the drawer. He thinks foley is cute. Foley is how people leave buildings that love them too hard.",
          }),
        ],
        next: "c3-hub",
      };

    case "chair":
      if (run.flags.mail || run.flags["granola-eaten"]) {
        return {
          beats: [
            beat({
              who: "night",
              text: "Taped under the seat: a one-page contract. Pugalisiose has already signed. The signature is a paw and a small heart. The demand is dental, and that the night manager stop hugging the talent.",
              item: "contract",
              flag: "chair",
            }),
            beat({
              who: "pugs",
              expr: "smug",
              text: "I negotiated dental for him too. I am not a monster. That's the bit. He might be. I'm still offering dental.",
            }),
          ],
          next: "c3-hub",
        };
      }
      return {
        beats: [
          beat({
            who: "night",
            text: "You sit. The chair sighs like it pays dues. Something is taped underneath, but your hands feel suddenly rude.",
          }),
          beat({
            who: "marlowe",
            text: "Stay seated. The good part works better if you don't stand up in the middle. Standing up is how scenes end.",
          }),
          beat({
            who: "pugs",
            text: "Don't get comfortable. Comfort is a set. If you already read the mail, check under the cushion. If you haven't, the cushion can wait.",
          }),
        ],
        next: "c3-hub",
      };

    case "drawer":
      return {
        beats: [
          beat({
            who: "pugs",
            text: run.flags.script
              ? "The cue sheet is still in your head. Boom. Then the pipe. Then the apology. You know which one is me."
              : "A drawer of terrible buttons. OPI's foley department was just this and a dream. Read the script if you want the order. Or mash them. Mashing is also cinema.",
          }),
        ],
        choices: [{ label: "Open the buttons", next: "open-foley" }],
      };

    case "c3-release":
      return {
        beats: [
          beat({
            who: "note",
            text: "The drawer spits a warm card. RELEASE. The building will open for that card the way a throat opens for an apology.",
            item: "release",
            flag: "release",
            egg: "foley",
            sfx: "correct",
          }),
          beat({
            who: "pugs",
            expr: "bark",
            text: "Apology was the last one. Don't ask me how I know. Ask the woods. The woods already reviewed me.",
          }),
        ],
        next: "c3-hub",
      };

    case "cut":
      return {
        beats: [
          beat({
            who: "you",
            text: "That's a cut.",
          }),
          beat({
            who: "marlowe",
            text: "Then I should hold him now. So it stays this good. I am the good one. You heard the song. You even said the line.",
            music: "stop",
          }),
          beat({
            who: "pugs",
            expr: "bark",
            text: "Run.",
          }),
          beat({
            who: "night",
            text: "The smile arrives late. Then the rest of him arrives, and the song stops like a throat. He is still sorry. The sorry is the size of the room.",
            showMarlowe: "horror",
            sfx: "vine-boom",
            shake: true,
          }),
        ],
        finish: {
          done: 3,
          title: "Don't Let Go",
          text: "The good one stops waiting for permission.",
          next: 4,
          scene: "bay",
        },
      };

    case "c4-intro":
      return {
        beats: [
          beat({
            who: "marlowe",
            music: "chase",
            showMarlowe: "horror",
            text: "I am not chasing you. I am keeping you. There is a difference, and the difference is that I am sorry the whole time.",
          }),
          beat({
            who: "pugs",
            expr: "bark",
            text: "LESS POETRY. MORE FEET. If you pick the pretty option I will bite the pretty option.",
          }),
          beat({
            who: "night",
            text: "The building learns your name. It says it in his voice, kindly, from every hallway you needed.",
          }),
        ],
        next: "c4-g1",
      };

    case "c4-g1":
      return {
        beats: [
          beat({
            who: "night",
            showMarlowe: "horror",
            text: "Bay three, backwards. Cables down like tripwires. He is at the far end, ducking to be polite to a doorframe, which makes the ducking worse.",
          }),
        ],
        choices: [
          { label: "Duck the cables and go", next: "c4-g1-ok" },
          { label: "Freeze and reason with him", next: "c4-g1-bad" },
        ],
      };
    case "c4-g1-ok":
      return {
        beats: [
          beat({
            who: "night",
            text: "You slide. Pugalisiose slides better, which he will mention forever. A cable twangs. Marlowe apologizes to the cable.",
            sfx: "whip",
          }),
        ],
        next: "c4-g2",
      };
    case "c4-g1-bad":
      return {
        beats: [
          beat({
            who: "night",
            sfx: "hell-naw",
            shake: true,
            danger: 1,
            text: "You say his name like a meeting. He thanks you for being civil, and a hand closes on the door you needed.",
          }),
          beat({
            who: "pugs",
            expr: "bark",
            text: "I bit a button off the coat. The button was load-bearing, morally. Move.",
          }),
        ],
        retry: "c4-g1",
      };

    case "c4-g2":
      return {
        beats: [
          beat({
            who: "night",
            text: "Reception again. The vending machine hums like it might pick a side. His reflection in the CRT is taller than the CRT allows.",
          }),
        ],
        choices: [
          { label: run.items.ball ? "Throw the historic ball" : "Tip the vending machine", next: "c4-g2-ok" },
          { label: "Hide behind the poster", next: "c4-g2-bad" },
        ],
      };
    case "c4-g2-ok":
      return {
        beats: [
          beat({
            who: "night",
            sfx: run.items.ball ? "roblox-hi" : "pluh",
            shake: !run.items.ball,
            text: run.items.ball
              ? "The ball vanishes into the dark. The dark brings it back, because of course he lettered in fetch. The fetch buys you the hall."
              : "Kibble cola detonates. He stops to clean it, because he would. He says the carpet didn't deserve that. You are already gone.",
          }),
        ],
        next: "c4-g3",
      };
    case "c4-g2-bad":
      return {
        beats: [
          beat({
            who: "marlowe",
            sfx: "sus",
            danger: 1,
            shake: true,
            text: "The poster is paper. He looks at it, then at you, genuinely hurt. You aren't in it yet. I can fix that. I am so good at fixing pictures.",
          }),
        ],
        retry: "c4-g2",
      };

    case "c4-g3":
      return {
        beats: [
          beat({
            who: "night",
            text: "The porch light paints a target on the concrete and calls it hospitality. He fits under it badly, on purpose, so you'll look.",
          }),
        ],
        choices: [
          { label: "Kill the light", next: "c4-g3-ok" },
          { label: "Run for the light. You can see there", next: "c4-g3-bad" },
        ],
      };
    case "c4-g3-ok":
      return {
        beats: [
          beat({
            who: "night",
            text: "Dark. He loses the polite version of himself and has to feel along the wall. He says excuse me to the wall. Pugalisiose does not say excuse me to anything.",
            sfx: "bone-crack",
          }),
        ],
        next: "c4-g4",
      };
    case "c4-g3-bad":
      return {
        beats: [
          beat({
            who: "marlowe",
            danger: 1,
            shake: true,
            sfx: "vine-boom",
            text: "You sprint into the one bright place. He is already there. He was always going to be there. See? Better. Come here. It will get better if you stop moving.",
          }),
        ],
        retry: "c4-g3",
      };

    case "c4-g4":
      return {
        beats: [
          beat({
            who: "night",
            text: "The trees. His voice is the song again, from the wrong direction, beautiful and close. It will get better. It will get better.",
          }),
        ],
        choices: [
          { label: "Follow Pugalisiose", next: "c4-g4-ok" },
          { label: "Follow the song", next: "c4-g4-bad" },
        ],
      };
    case "c4-g4-ok":
      return {
        beats: [
          beat({
            who: "pugs",
            expr: "bark",
            trust: 1,
            text: "He does not look back. Trust, in this forest, is a direction. You take it. The song gets quieter, which hurts, because the song was good.",
          }),
        ],
        next: "c4-g5",
      };
    case "c4-g4-bad":
      return {
        beats: [
          beat({
            who: "night",
            danger: 1,
            sfx: "cat-laugh",
            text: "The beautiful direction is his open arms. You catch yourself a step too late. Pugalisiose body-checks your ankle like a very short bouncer.",
          }),
          beat({ who: "pugs", text: "We are not walking into the chorus. I don't care how good the chorus is." })],
        retry: "c4-g4",
      };

    case "c4-g5":
      return {
        beats: [
          beat({
            who: "night",
            text: "You still have the foley in your head, which is the worst pocket. He is close enough that sorry has a temperature.",
          }),
        ],
        choices: [
          { label: "The metal pipe", next: "c4-g5-ok" },
          { label: "Play the pretty song back at him", next: "c4-g5-bad" },
        ],
      };
    case "c4-g5-ok":
      return {
        beats: [
          beat({
            who: "night",
            sfx: "metal-pipe",
            shake: true,
            text: "The pipe hits concrete and the concrete files a complaint. He flinches like the take was ruined. It was. You run through the ruined take.",
          }),
        ],
        next: "c4-g6",
      };
    case "c4-g5-bad":
      return {
        beats: [
          beat({
            who: "marlowe",
            danger: 1,
            sfx: "goofy",
            text: "The pretty song makes him cry, which is real, and then he hugs the air you were just standing in. Crying does not shorten the arms. Pugalisiose drags you by the laces.",
          }),
        ],
        retry: "c4-g5",
      };

    case "c4-g6":
      return {
        beats: [
          beat({
            who: "night",
            text: "The lot gate. The lock is a joke the building tells with a straight face. Beyond it, moonlight, and a clearing that looks like a set that got its budget.",
          }),
        ],
        choices: [
          { label: "Use the RELEASE card", next: "c4-g6-card", ifItem: "release" },
          { label: "Let Pugalisiose negotiate with the lock", next: "c4-g6-pug" },
          { label: "Ask Marlowe to open it. As a favor.", next: "c4-g6-bad" },
        ],
      };
    case "c4-g6-card":
      return {
        beats: [
          beat({
            who: "night",
            sfx: "correct",
            text: "The card believes you. The gate believes the card. Marlowe stops at the threshold like it is a line even he won't cross without an invitation.",
          }),
        ],
        finish: {
          done: 4,
          title: "The Dailies",
          text: "The gate gives. The clearing was always the last set.",
          next: 5,
          scene: "clearing",
        },
      };
    case "c4-g6-pug":
      return {
        beats: [
          beat({ who: "pugs", expr: "bark", sfx: "got-this", text: "I got this. Again. My skull is a keycard with better benefits." }),
          beat({
            who: "night",
            sfx: "whip",
            shake: true,
            text: "The lock has met him before. It opens. Marlowe, on the other side of the threshold, folds his hands so they look shorter.",
          }),
        ],
        finish: {
          done: 4,
          title: "The Dailies",
          text: "The gate gives. The clearing was always the last set.",
          next: 5,
          scene: "clearing",
        },
      };
    case "c4-g6-bad":
      return {
        beats: [
          beat({
            who: "marlowe",
            danger: 1,
            shake: true,
            sfx: "hell-naw",
            text: "Of course. He opens his arms instead of the gate. A favor is a kind of hold. You asked the wrong door.",
          }),
        ],
        retry: "c4-g6",
      };

    case "c4-rescue":
      return {
        rescue: true,
        beats: [
          beat({
            who: "pugs",
            expr: "bark",
            sfx: "chicken",
            shake: true,
            text: "He almost folded you into the hug. I am opposed. I am also teeth. This coat tastes like a lost-and-found.",
          }),
          beat({
            who: "night",
            danger: -3,
            text: "Pugalisiose gets a mouthful of wool and a philosophical objection. Marlowe lets go, because hurting the star is the one line he still has. The line is fraying.",
          }),
          beat({
            who: "marlowe",
            text: "Sorry. Sorry. I forget how hard sorry is when the arms are this long. Go on. I'll try to be farther.",
          }),
        ],
        retry: "resume",
      };

    case "c5-intro":
      return {
        beats: [
          beat({
            who: "night",
            music: "stop",
            showMarlowe: "horror",
            text: "The clearing is a set. The trees are extras. They are not paid enough to move. The chase music dies in the grass like it was never hired.",
          }),
          beat({
            who: "marlowe",
            text: "I finished filing the moon. It is still up. I would like notes. I was only keeping the good part. You keep letting it leave, and then the building is empty, and everyone asks why I stay.",
          }),
          beat({
            who: "pugs",
            expr: "blep",
            text: "The good part is me leaving, Marlowe. Watch. This is the good part, walking. It has a name. You are going to hear all of it.",
          }),
          beat({
            who: "marlowe",
            text: "Don't. If you go, the song ends. If the song ends I have to be a man again, and the man is worse at nights than I am.",
          }),
        ],
        next: "c5-hub",
      };

    case "c5-hub":
      return idle(
        "c5-hub",
        beat({
          who: "pugs",
          expr: "worry",
          text: "Tell him the movie is allowed to end. I'll back you up. If you have a snack or a contract, those are also arguments. Hugs are not arguments.",
        }),
        {
          hub: true,
          objective: "Give the night an ending",
          choices: [
            { label: "The movie is allowed to end", next: "end-true" },
            { label: "Offer the existential treat", next: "end-treat", ifItem: "treat" },
            { label: "Slide the contract across the grass", next: "end-union", ifItem: "contract", ifTrust: 3 },
            { label: "Accept the hug", next: "end-hug" },
            { label: "The pipe, one last time", next: "end-pipe" },
          ],
        },
      );

    case "end-true":
      return {
        ending: "happy",
        beats: [
          beat({ who: "you", text: "The movie can end. That's what movies are for." }),
          beat({
            who: "pugs",
            expr: "blep",
            music: "happy",
            text: "And I am in it. Dental pending. Coming whenever we're ready. Not because a building is lonely.",
          }),
          beat({
            who: "marlowe",
            showMarlowe: "horror",
            text: "Okay. Then I will sit. If I sit, the arms are shorter. I can learn the moon on my own time.",
          }),
          beat({
            who: "night",
            text: "He sits. The lantern goes out on purpose. Pugalisiose puts one paw on his shoe, which is forgiveness with conditions.",
          }),
          beat({ who: "pugs", expr: "bark", text: "Say my name before we go. All of it. The credits are watching." }),
          beat({ who: "you", sfx: "correct", text: "Pugalisiose." }),
          beat({
            who: "pugs",
            expr: "bark",
            sfx: "bone-riff",
            text: "Now we dance. The dance is mandatory. I invented the contract just now and it is already ratified.",
          }),
          beat({
            who: "night",
            text: "OPI lets the night be a night. If there is a poster of this, you are on it at last. Small. Leaving. That is the ending.",
          }),
        ],
      };

    case "end-treat":
      return {
        ending: "happy",
        beats: [
          beat({
            who: "night",
            text: "You hold out the treat. He takes it with two fingers, like it might be holy, or like he is trying to remember how hands work when they are not holding someone.",
            sfx: "correct",
          }),
          beat({
            who: "marlowe",
            music: "happy",
            text: "This is the nicest thing the dark has been handed. I don't know how to file it. Maybe I don't.",
          }),
          beat({
            who: "pugs",
            expr: "smug",
            text: "Told you. Snacks. The whole horror was a snack deficiency. I am only a little joking.",
          }),
          beat({
            who: "night",
            text: "He sits in the grass and eats slowly, so the moment has to end on its own. Pugalisiose dances anyway. The dance does not ask permission.",
            sfx: "bone-riff",
          }),
        ],
      };

    case "end-union":
      return {
        ending: "union",
        beats: [
          beat({
            who: "pugs",
            expr: "smug",
            text: "Local 2026. Dental for the talent and for the night manager. No hugging the cast. The moon can be filed incorrectly, as a hobby, off the clock.",
          }),
          beat({
            who: "marlowe",
            music: "happy",
            sfx: "bone-riff",
            text: "He signs with a twig. I have always wanted dental. And for someone to tell me the song can stop without the world stopping.",
          }),
          beat({
            who: "night",
            text: "You are shop steward, which pays in snacks. Pugalisiose shakes on it, which is mostly falling over with intent. Marlowe stays seated. The arms stay in his lap. The credits roll warm.",
          }),
        ],
      };

    case "end-hug":
      return {
        ending: "hug",
        beats: [
          beat({
            who: "night",
            music: "stop",
            sfx: "sus",
            text: "You step in. It is warm. It is exactly as kind as he promised. The kind has no door on the far side.",
          }),
          beat({
            who: "pugs",
            expr: "worry",
            text: "Hey. Hey. This is not the ending. This is the poster without us leaving it. Spit the hug out.",
          }),
          beat({
            who: "marlowe",
            text: "See? Better. We can stay right here. Coming never has to hurt if we never check the date.",
          }),
        ],
      };

    case "end-pipe":
      return {
        ending: "pipe",
        beats: [
          beat({
            who: "night",
            sfx: "metal-pipe",
            shake: true,
            text: "The pipe, one last time. He flinches like a ruined take. One star, he says, softly. Too much pipe.",
          }),
          beat({
            who: "marlowe",
            text: "He folds himself back toward the trees, still apologizing to the grass. I can be farther. I am practicing.",
          }),
          beat({
            who: "pugs",
            expr: "blep",
            music: "happy",
            text: "Ugly win. I'll take it. I would like to be happy now, though. On the record. Say the name. Then we clock out like people.",
            sfx: "correct",
          }),
        ],
      };

    default:
      return {
        beats: [beat({ who: "night", text: "The scene slips. Pugalisiose waits, which is a kind of courage." })],
        next: "c1-hub",
      };
  }
}

function hubReturn(run: Run) {
  if (run.chapter === 1) return "c1-hub";
  if (run.chapter === 2) return run.scene === "lobby" ? "c2-lobby-hub" : "c2-hub";
  if (run.chapter === 3) return "c3-hub";
  if (run.chapter === 5) return "c5-hub";
  return "c4-g1";
}

function pugMenu(run: Run): Node {
  const choices: Choice[] = [
    { label: "Pet him", next: "pet" },
    { label: "Speak", next: "speak" },
    { label: "Do a trick", next: "trick" },
    { label: "Read the collar", next: "collar", unlessFlag: "collar-read" },
    { label: "What if your name was Marlowe?", next: "namesake", unlessFlag: "namesake" },
  ];
  if (run.items.granola && !run.flags["granola-eaten"]) choices.push({ label: "Offer the granola", next: "granola" });
  choices.push({ label: "Back", next: hubReturn(run) });
  const thoughts = [
    "He's being nice. Nice is not the same as safe. The peppermint, however, was real, and I respect a real peppermint.",
    "Don't read the scratches while he's watching. Read them while he's watching. I want a witness with a badge.",
    "The song is pretty. Pretty is how they keep you seated. If he asks to hold me, say no like you mean the no.",
    "LESS TALK. If you are in this menu during a chase I am going to unionize against you personally.",
    "Tell him the movie can end. I'll back you up. I have been backing you up since the bush.",
  ];
  return {
    hub: true,
    beats: [
      beat({
        who: "pugs",
        expr: run.chapter >= 4 ? "bark" : run.chapter === 3 ? "worry" : "blep",
        text: thoughts[run.chapter - 1] ?? thoughts[0],
      }),
    ],
    choices,
  };
}

function petNode(run: Run): Node {
  const i = Math.min(run.pets, PET_LINES.length - 1);
  const dance = run.pets >= 6;
  return {
    beats: [
      beat({
        who: "pugs",
        expr: dance ? "bark" : "blep",
        text: PET_LINES[i],
        pet: true,
        trust: 1,
        sfx: dance ? "bone-riff" : run.pets === 2 ? "goofy" : undefined,
        egg: dance ? "dance" : undefined,
        shake: dance,
      }),
    ],
    next: "pug",
  };
}

function trickNode(run: Run): Node {
  const tricks = [
    {
      text: "He spins. Physics files a complaint and then withdraws it, because he stuck the landing and looked extremely employed.",
      sfx: "chicken",
      expr: "bark" as Expr,
    },
    {
      text: "He tries to roll over. His skeleton files separately. Everyone is fine. The vibe is not.",
      sfx: "bone-crack",
      expr: "worry" as Expr,
    },
    {
      text: "Play dead. He commits. From the trees, politely, someone claps. You do not see the hands. You hear them.",
      sfx: "sus",
      expr: "smug" as Expr,
    },
  ];
  const t = tricks[run.tricks % tricks.length];
  return {
    beats: [
      beat({
        who: "pugs",
        expr: t.expr,
        text: t.text,
        sfx: t.sfx,
        trust: 1,
        flag: "trick-tick",
      }),
    ],
    next: "pug",
  };
}

export function introFor(chapter: number) {
  return (["c1-intro", "c2-intro", "c3-intro", "c4-intro", "c5-intro"][chapter - 1] ?? "c1-intro");
}

export function sceneForGate(nodeId: string | null, fallback: SceneId): SceneId {
  if (!nodeId) return fallback;
  if (nodeId.startsWith("c4-g2")) return "lobby";
  if (nodeId.startsWith("c4-g3")) return "studio";
  if (nodeId.startsWith("c4-g4")) return "forest";
  if (nodeId.startsWith("c4-g6")) return "clearing";
  if (nodeId.startsWith("c4")) return "bay";
  return fallback;
}

export const ITEM_LABELS: { id: string; label: string }[] = [
  { id: "badge", label: "Badge" },
  { id: "ball", label: "Ball" },
  { id: "treat", label: "Treat" },
  { id: "granola", label: "Granola" },
  { id: "reel", label: "Reel" },
  { id: "release", label: "Release" },
  { id: "contract", label: "Contract" },
];

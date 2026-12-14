export const site = {
  name: "YT Automates",
  shortName: "YTA",
  tagline: "Your channel, on the map.",
  description:
    "Faceless YouTube Shorts made in your browser with your own Gemini key — written, voiced, rendered, and uploaded straight to your channel. Free.",
  email: "desk@ytautomates.com",
  url: "https://ytautomates.com",
  established: "2026",
};

export const nav = [
  { label: "The route", href: "/#route" },
  { label: "Sample desk", href: "/#desk" },
  { label: "What ships", href: "/#ships" },
  { label: "Cost", href: "/#pricing" },
  { label: "Questions", href: "/#questions" },
];

export const ticker = [
  "Free, not freemium",
  "Bring your own Gemini key",
  "Renders in your browser",
  "Uploads to your channel",
  "9:16 Shorts",
  "Captions baked in",
  "No watermark",
  "Your channel stays yours",
];

export const route = [
  {
    step: "01",
    coord: "18°31′N · 73°51′E",
    title: "Paste your Gemini key",
    body:
      "Make a key in Google AI Studio and drop it in. It stays in this browser tab and only ever talks to Google — we never see it.",
    note: "No sign-up on our side",
  },
  {
    step: "02",
    coord: "19°04′N · 72°52′E",
    title: "Connect your channel",
    body:
      "One tap through Google's own consent screen. We never ask for your password, and you can revoke access from your Google account at any time.",
    note: "Google OAuth · YouTube upload",
  },
  {
    step: "03",
    coord: "21°08′N · 79°05′E",
    title: "Give the desk one line",
    body:
      "A question, a headline, a strange fact. Gemini writes the hook, three beats, a closing line, and the title, description, and tags.",
    note: "Uses your key, your quota",
  },
  {
    step: "04",
    coord: "28°36′N · 77°12′E",
    title: "Render, review, upload",
    body:
      "The Short is voiced, drawn, and captioned in this tab. Check it, tidy the metadata, then send it to your channel as a public video.",
    note: "About a minute, start to finish",
  },
];

export const ships = [
  {
    ref: "S-01",
    title: "A captioned 9:16 Short",
    body:
      "Thirty to fifty seconds at 1080×1920. A title card, three beats, and a closing line, with every spoken word captioned on the frame.",
    tags: ["1080×1920", "30 fps", "Baked captions"],
  },
  {
    ref: "S-02",
    title: "A voice, not a robot",
    body:
      "Gemini reads the script aloud in the voice you pick — a low narrator, a warm guide, or a bright host. No microphone, no screen recording.",
    tags: ["3 voices", "Gemini TTS", "No mic"],
  },
  {
    ref: "S-03",
    title: "Title, description, tags",
    body:
      "Written with the script and editable before upload. The finished file goes from your browser straight to your channel, metadata attached.",
    tags: ["Editable", "Direct upload", "No watermark"],
  },
];

export const shipWith = [
  "Script with a hook, three beats, and a close",
  "A voiceover in the voice you picked",
  "A 9:16 render with captions baked in",
  "Title, description, and tags — all editable",
  "One-click upload to your own channel",
  "No watermark, no queue, no card",
];

export const samples = [
  {
    id: "mystery",
    label: "Mystery",
    title: "The Lighthouse That Was Never Built",
    hook:
      "Every chart of the island shows a lighthouse. The island has never had one.",
    beats: [
      "A 1911 admiralty chart marks a tower at the north point.",
      "The keeper's log runs for six years — from a building that is not there.",
      "The final entry is a single word: tide.",
    ],
    caption: "the island has never had one.",
    length: "0:47",
  },
  {
    id: "science",
    label: "Science",
    title: "What a Dead Whale Taught Us About Cities",
    hook:
      "A whale fell in the middle of a city, and biologists learned how a forest thinks.",
    beats: [
      "In 1970, a 14-metre carcass was towed onto a beach and left there on purpose.",
      "What moved in first was not what anyone predicted.",
      "The lesson now shapes how we plant the edges of cities.",
    ],
    caption: "not what anyone predicted.",
    length: "0:52",
  },
  {
    id: "money",
    label: "Money",
    title: "The Town That Printed Its Own Money",
    hook:
      "For eleven months, a mill town ran on its own currency. Then the fines started.",
    beats: [
      "Wages were paid in notes that expired if you hoarded them.",
      "Shops accepted them because everyone else did.",
      "A single tax ruling ended the experiment overnight.",
    ],
    caption: "then the fines started.",
    length: "0:44",
  },
  {
    id: "history",
    label: "History",
    title: "The Island That Appeared on Every Map",
    hook:
      "For two hundred years, ships avoided an island that never existed.",
    beats: [
      "A fourteenth-century portolan describes an island called Hy-Brasil.",
      "Cartographers copied it forward, century after century.",
      "In 1873, a ship went looking for it and found only weather.",
    ],
    caption: "it never existed.",
    length: "0:58",
  },
];

export const costs = [
  {
    id: "desk",
    name: "The desk",
    price: "$0",
    cadence: "forever",
    blurb:
      "No subscription, no credits, no card. Render as many Shorts as your own key can carry.",
    features: [
      "Renders in your browser",
      "Captions and voices included",
      "Unlimited uploads",
      "No watermark",
    ],
    cta: "Open the desk",
    href: "/studio",
    badge: "Free",
    featured: true,
  },
  {
    id: "gemini",
    name: "The AI",
    price: "Your key",
    cadence: "paid to Google",
    blurb:
      "You talk to Google directly with your own Gemini API key. Their free tier covers a few Shorts a day; past that you pay Google, not us.",
    features: [
      "Key stays in this tab",
      "Your quota, no markup",
      "Any Gemini API key works",
    ],
    cta: "Get a free key",
    href: "https://aistudio.google.com/apikey",
    badge: null,
    featured: false,
  },
  {
    id: "channel",
    name: "Your channel",
    price: "Yours",
    cadence: "your call",
    blurb:
      "Uploads go from your browser to your own channel as a public video. Edit the title, change visibility, or delete it whenever you like.",
    features: [
      "You own the video",
      "Public — change it anytime",
      "Revoke access anytime",
    ],
    cta: "Connect YouTube",
    href: "/studio",
    badge: null,
    featured: false,
  },
];

export const faqs = [
  {
    q: "Is it really free?",
    a: "Yes. There is no subscription, no credit system, and no card. You bring your own Gemini API key, so any AI usage is billed by Google to you directly — their free tier covers a few Shorts a day. The desk itself costs nothing.",
  },
  {
    q: "Where does my Gemini key go?",
    a: "Only to Google's Gemini API, from your browser. It is never sent to our server, never saved to local storage, and is gone when you refresh or close the tab.",
  },
  {
    q: "Where is the video rendered?",
    a: "In this browser tab, using your device's own canvas and media engine. Nothing is uploaded to us. The finished file goes straight from your browser to YouTube.",
  },
  {
    q: "Why do I have to connect YouTube?",
    a: "Uploading to your channel needs your permission. You approve it once on Google's own consent screen, and we never see your password. You can revoke access from your Google account at any time.",
  },
  {
    q: "Will the video be public?",
    a: "Yes. Uploads go to your channel with public visibility, because that is what you asked for when filing the brief. You can switch it to unlisted or private, or delete it, in YouTube Studio. One caveat: Google sometimes holds uploads from API projects it has not reviewed as private until the project passes verification.",
  },
  {
    q: "Can I review and edit before uploading?",
    a: "Always. Watch the finished Short first, change the title, description, or tags, and only press upload when you are happy with it.",
  },
  {
    q: "How long does an episode take?",
    a: "Writing the script and voiceover takes under a minute. Rendering happens in real time in your browser — about forty seconds for a forty-second Short. Keep this tab visible while it draws.",
  },
  {
    q: "Does it work on a phone?",
    a: "It works in Chrome on Android and in Safari on recent iPhones, but a desktop browser renders faster and is less likely to run out of memory.",
  },
  {
    q: "Who owns the video?",
    a: "You do. The script, the voiceover, and the render are yours to publish, edit, re-cut, or delete. There is no watermark and we keep no copy.",
  },
  {
    q: "Do I need to show my face?",
    a: "No. Every episode is designed to work faceless — voiceover, paper maps, and captions carry it.",
  },
];

export const voices = [
  { id: "atlas", label: "Atlas", detail: "Low, calm narrator" },
  { id: "meadow", label: "Meadow", detail: "Warm, unhurried guide" },
  { id: "harbor", label: "Harbor", detail: "Bright, brisk host" },
] as const;

export type VoiceId = (typeof voices)[number]["id"];

export const ideas = [
  "The town that paid its teachers in its own currency",
  "Why every old map has a fake island on it",
  "What happens to a city when the river changes its mind",
  "The machine that was built to predict the weather and failed for 40 years",
  "The quiet reason airline food tastes different",
  "A museum for things that were never found",
  "How a single spreadsheet error emptied a country's economy",
  "The last lighthouse keeper on the coast",
];

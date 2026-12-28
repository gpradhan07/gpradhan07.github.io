/** Content for the loss-surface site. Edit here; the components only draw it. */
import { CODE_CARD } from '@/constants/site'

export const NAME = CODE_CARD.className
export const MISSION = CODE_CARD.mission

/** The About text: who you are, in two short paragraphs. */
export const INTRO = [
  'I’m Gourav, a data science engineer in Bangalore. I build deep learning models that hear speech and recognise movement, and get them running on a chip small enough for a battery-powered device.',
  'So far I have built six speech and motion models on my own, plus the mobile app that shows their results live. I also work with large language models, data and web apps.',
]

/** Typed one after another behind "I ..." on the first screen. Keep them short. */
export const BUILDS = [
  'build models for tiny chips',
  'quantize models to INT8',
  'turn raw data into features',
  'test models live on the chip',
  'build clean data pipelines',
  'work with LLMs and transformers',
  'build web apps around models',
  'make mobile apps with live results',
]

/** What you do, one line each. */
export const WHAT_I_DO = [
  ['Audio models', 'Wake words, speech intent and voice activity detection.'],
  ['Motion models', 'Gestures, human activity and falls, read from motion sensors.'],
  ['Edge deployment', 'Models tested live on the chip, from a quiet room to a noisy one.'],
  ['Data and LLMs', 'Data pipelines, embeddings and transformers, with web and mobile apps on top.'],
] as const

export const FACTS = [
  ['Now', 'Data Science Engineer L2, Ambient Scientific'],
  ['Base', CODE_CARD.base],
  ['Experience', `${CODE_CARD.years}+ years`],
  ['Focus', 'Edge AI computing and model building'],
  [
    'Education',
    'B.Tech in Computer Science and Engineering, Centurion University of Technology and Management, 2019 to 2023, 8.2 CGPA',
  ],
  [
    'Google Cloud, 2025',
    'Skill badges in multimodal RAG and prompt design. Courses in MLOps, vector search and transformers.',
  ],
] as const

export const JOB = {
  role: 'Data Science Engineer L2',
  company: 'Ambient Scientific',
  /** The company's mark, in public/. */
  logo: '/ambient-scientific-mark.svg',
  /** First month, as year-month. The timeline runs from here to today. */
  start: '2023-08',
  /** Marked on the timeline at `month`; `shown` is the date visitors read. */
  steps: [
    { month: '2023-08', shown: 'Aug 2023', label: 'Intern' },
    { month: '2023-11', shown: 'Nov 2023', label: 'Full-time, L1' },
    { month: '2025-07', shown: '2025', label: 'Promoted to L2' },
  ],
  url: 'https://www.ambientscientific.ai/',
  summary:
    'I build neural networks that run on GPX10 Pro, a low-power AI chip for battery-powered devices. No cloud needed.',
}

/** Figures published by Ambient Scientific on its product page (read 28 Dec 2026). */
export const CHIP = {
  name: 'GPX10 Pro',
  url: 'https://www.ambientscientific.ai/product',
  summary:
    'The AI processor my models run on, made for small devices that stay on all day. After INT8 quantization, their accuracy on the chip stays within about 2% of Python.',
  specs: [
    {
      value: '< 100 µW',
      label: 'Always-on power',
      text: 'AI keeps running on less than a ten-thousandth of a watt, so a small battery lasts longer.',
    },
    {
      value: '10',
      label: 'AI cores',
      text: 'Five stay on to listen and sense. The other five switch on for heavier work.',
    },
    {
      value: '2 MB',
      label: 'On-chip memory',
      text: 'Models have to be compact to fit, which is why quantization matters.',
    },
    {
      value: '512 GOPS',
      label: 'Peak speed',
      text: 'Up to 512 billion operations a second, so answers come from the device itself.',
    },
  ],
} as const

export type Sense = 'audio' | 'sensor'

export const SENSES: {
  id: Sense
  label: string
  title: string
  results: string[]
}[] = [
  {
    id: 'audio',
    label: 'Audio',
    title: 'Wake word, speech intent, voice activity',
    results: ['Wake word', 'Speech intent', 'Voice detected'],
  },
  {
    id: 'sensor',
    label: 'Sensor',
    title: 'Gestures, human activity, falls',
    results: ['Gesture', 'Activity', 'Fall'],
  },
]

/**
 * Accuracy in percent, from the Ambient Scientific model zoo (read 28 Dec 2026).
 * `accuracy` is the zoo's own figure and `note` says what it measures. `chip` is
 * for the same model running live on GPX10 Pro. Leave null until measured. A
 * column appears on the site as soon as one of its figures is filled in.
 */
export const REPORT: {
  sense: Sense
  model: string
  accuracy: number | null
  chip: number | null
  /** Set when the figures are rounded, to show "~". */
  approx?: boolean
  note?: string
  /** Size and speed, from the model zoo. */
  facts?: string
}[] = [
  {
    sense: 'audio',
    model: 'Wake word',
    accuracy: 95.7,
    chip: null,
    note: 'Recall in a quiet room',
    facts: '115 KB, 0.45 false alarms an hour',
  },
  {
    sense: 'audio',
    model: 'Speech intent',
    // From Gourav, for the newer model. The zoo still lists the older one at 90.
    accuracy: 98.2,
    chip: null,
    note: 'Spoken commands for lights, fan, TV and curtains',
  },
  {
    sense: 'audio',
    model: 'Voice activity detection',
    // From Gourav. The zoo has no figure for this model.
    accuracy: 96.5,
    chip: null,
    note: 'Detects human speech and ignores other sounds',
    facts: 'About 32 KB, works on raw audio',
  },
  {
    sense: 'sensor',
    model: 'Gesture recognition',
    accuracy: 97.1,
    chip: null,
    note: 'Swipes and grabs recognised',
    facts: '44 KB, 54 ms per run',
  },
  {
    sense: 'sensor',
    model: 'Human activity recognition',
    accuracy: 99.4,
    chip: null,
    note: 'Accuracy over 7 activities',
    facts: '25 KB, 99.36% in INT8 and 99.39% before',
  },
  {
    sense: 'sensor',
    model: 'Fall detection',
    accuracy: 95,
    chip: null,
    note: 'Staged falls found, tested on the device',
  },
]

/** One line on how the live test was run: people, places, attempts. */
export const LIVE_TEST =
  'Tested live on GPX10 Pro in a quiet room, in a working office and with background noise.'

/** The company's mobile app, shown under Experience. Fill in `url` to add a link. */
export const APP = {
  name: 'NuraSync',
  where: 'Mobile app on Google Play and the App Store',
  summary:
    'I build the app that shows these models working live. It connects to the board over Bluetooth, gives each AI feature its own screen and updates the board’s firmware wirelessly.',
  tools: ['React Native', 'Kotlin', 'Swift', 'Bluetooth'],
  url: '',
}

/**
 * Your own projects, not company work. Until a project has a `url` it is marked
 * "Coming soon"; adding one turns the name into a link. Add results only once
 * they have been measured.
 */
export const PROJECTS: { name: string; where?: string; summary: string; tools?: string[]; url?: string }[] = [
  {
    name: 'Datasheet Assistant',
    where: 'LLM with RAG',
    summary:
      'Ask a question about a long chip datasheet and get the answer with its page number. If the answer is not there, it says so instead of guessing.',
    tools: ['Embeddings', 'PostgreSQL', 'Next.js'],
    url: '',
  },
  {
    name: 'Pocket Assistant',
    where: 'LLM fine-tuning',
    summary:
      'A small language model, fine-tuned to turn a plain sentence into a phone action and shrunk to run with no internet.',
    tools: ['Hugging Face', 'LoRA', 'Quantization'],
    url: '',
  },
  {
    name: 'Irregular Heartbeat Detection',
    where: 'Edge AI',
    summary:
      'An irregular heartbeat can come and go, and sending every beat to the cloud drains a wearable’s battery. This tiny neural network checks the rhythm on the device and sends only alerts.',
    tools: ['PyTorch', '1D CNN', 'INT8'],
    url: '',
  },
]

export const STAGES = [
  {
    id: 'ingest',
    label: 'Ingest',
    text: 'Records arrive from the outside world. Some of them will be wrong, and nobody will warn you.',
  },
  {
    id: 'validate',
    label: 'Validate',
    text: 'The gate checks each record before anything depends on it. Bad ones go to quarantine, where they can be inspected and replayed.',
  },
  {
    id: 'transform',
    label: 'Transform',
    text: 'Raw records become features: the cubes come out as spheres, all in one shape the model understands.',
  },
  {
    id: 'train',
    label: 'Train',
    text: 'The model learns from whatever reaches it. Feed it corrupted records and its health drops.',
  },
  {
    id: 'serve',
    label: 'Serve',
    text: 'Predictions go out to users. An unhealthy model still answers; it just answers wrongly.',
  },
] as const

/**
 * Add or remove names freely; the 3D scene and the list both follow. The resume
 * sheet shows `resume`, or the first two items where that is left out.
 */
export const SKILLS: { group: string; items: string[]; resume?: string[] }[] = [
  {
    group: 'Deep learning',
    items: ['PyTorch', 'TensorFlow', 'Keras', 'Neural networks', 'CNNs', 'Transfer learning'],
  },
  {
    group: 'On-chip AI',
    resume: ['C', 'INT8 quantization'],
    items: [
      'INT8 quantization',
      'Signal processing',
      'TensorFlow Lite',
      'Mel spectrograms',
      'C',
      'Sensor data',
      'ARM Cortex-M',
    ],
  },
  {
    group: 'LLMs',
    items: ['Transformers', 'Attention', 'Tokenization', 'Vectorization', 'Embeddings', 'Hugging Face'],
  },
  {
    group: 'Data',
    items: ['Python', 'pandas', 'NumPy', 'scikit-learn', 'Matplotlib', 'Seaborn', 'Dashboards', 'Kaggle'],
  },
  {
    group: 'Frontend',
    items: ['Next.js', 'React', 'TypeScript', 'JavaScript', 'HTML', 'CSS', 'Tailwind CSS', '3D design'],
  },
  {
    group: 'Backend',
    items: ['MySQL', 'PostgreSQL', 'SQL', 'Node.js', 'REST APIs', 'Git', 'GitHub'],
  },
  {
    group: 'Mobile',
    items: ['React Native', 'Kotlin', 'Swift', 'Bluetooth'],
  },
]

/** Leave a value empty to hide that link. */
export const CONTACT = {
  email: 'pradhankgourav@gmail.com',
  phone: '',
  github: 'https://github.com/gpradhan07',
  linkedin: 'https://www.linkedin.com/in/gourav07/',
}

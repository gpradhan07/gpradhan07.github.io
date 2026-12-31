/** Content for the loss-surface site. Edit here; the components only draw it. */
import { CODE_CARD } from '@/constants/site'

export const NAME = CODE_CARD.className
export const MISSION = CODE_CARD.mission

/** The About text: who you are, in two short paragraphs. */
export const INTRO = [
  'I am a Data Science Engineer based in Bangalore with 3+ years of experience in Edge AI. I design and train deep learning models for speech and motion recognition, and optimise them to run on low-power chips in battery-powered devices.',
  'I have independently built six of these models, along with the mobile app that shows their results live. I also work with large language models, data pipelines and web applications.',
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

/** How you work, step by step. What you build is told in other sections, so it is not repeated here. */
export const HOW_I_WORK = [
  ['Prepare', 'Every model starts with its recordings. I prepare the microphone and motion data before any training begins.'],
  ['Train', 'I tune each network for accuracy, size and speed together, because a small device needs all three.'],
  ['Verify', 'I compare desktop and hardware results side by side for every version, so any loss is caught early.'],
  ['Deliver', 'I support partners through proofs of concept, with the models running on real hardware.'],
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
  /** The line under the company on the small resume sheet. */
  areas: 'Speech and audio AI, motion recognition, on-device deployment, data and LLM applications',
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
  results: string[]
}[] = [
  {
    id: 'audio',
    label: 'Audio',
    results: ['Wake word', 'Speech intent', 'Voice detected'],
  },
  {
    id: 'sensor',
    label: 'Sensor',
    results: ['Gesture', 'Activity', 'Fall'],
  },
]

/**
 * Accuracy in percent, from the Ambient Scientific model zoo (read 28 Dec 2026).
 * `accuracy` is the zoo's own figure and `note` says what it measures. `chip` is
 * for the same model running live on GPX10 Pro. Leave null until measured;
 * it then appears on that model's card.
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
    note: 'Wake words caught in a quiet room',
    facts: 'Only 115 KB, yet it needs no cloud',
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
    facts: '25 KB, stays as accurate in INT8',
  },
  {
    sense: 'sensor',
    model: 'Fall detection',
    accuracy: 95,
    chip: null,
    note: 'Falls detected in tests on the device',
  },
]

/** One line on how the live test was run: people, places, attempts. */
export const LIVE_TEST =
  'Tested live on GPX10 Pro in a quiet room, in a working office and with background noise.'

/** The company's mobile app, shown under Experience right after the models. Fill in `url` to add a link. */
export const APP = {
  name: 'NuraSync',
  where: 'Mobile app on Google Play and the App Store',
  summary:
    'I build the app that shows these models working live. It connects to the board over Bluetooth, gives each AI feature its own screen and updates the board’s firmware wirelessly.',
  tools: ['React Native', 'Kotlin', 'Swift', 'Bluetooth'],
  url: '',
  /** Real screens of the app, in public/, 540 by 1173. The middle one is shown larger. */
  screens: [
    {
      src: '/nurasync/gesture.jpg',
      caption: 'Gestures',
      alt: 'The gesture screen: a hand is waving, recognised as Waving Hand with 94%.',
    },
    {
      src: '/nurasync/activity.jpg',
      caption: 'Activity',
      alt: 'The activity screen: a running figure, with Running as the current activity and 34 steps counted.',
    },
    {
      src: '/nurasync/update.jpg',
      caption: 'Wireless update',
      alt: 'The update screen: new firmware is 64% written to the board over Bluetooth.',
    },
  ],
}

/**
 * Your own projects, not company work. Until a project has a `url` it is marked
 * "Coming soon"; adding one gives it its own row with buttons. Add results only once
 * they have been measured.
 */
export const PROJECTS: {
  name: string
  where?: string
  summary: string
  tools?: string[]
  /** One measured result. */
  result?: string
  url?: string
  /** The public repository. */
  code?: string
  /** Files in public/, 1600 by 1000, in the order they are shown. */
  pictures?: { src: string; alt: string; caption: string }[]
}[] = [
  {
    name: 'Datasheet Assistant',
    where: 'LLM application with retrieval-augmented generation (RAG)',
    summary:
      'Helps engineers find specifications in long chip datasheets. It retrieves the relevant passages, generates a concise answer and highlights the source in the PDF. Each number is verified against the document before it is shown, and questions the datasheet does not cover are reported as not found.',
    result: '93% accuracy on 250 test questions',
    tools: ['Gemini', 'Python', 'Next.js', 'TypeScript', 'PostgreSQL'],
    url: 'https://datasheet-assistant-ten.vercel.app',
    code: 'https://github.com/gpradhan07/datasheet-assistant',
    pictures: [
      {
        src: '/projects/datasheet-assistant/start.jpg',
        caption: 'Drop a PDF to start',
        alt: 'Start page with the heading “Ask any chip datasheet”, a box to drop a PDF and five example chips.',
      },
      {
        src: '/projects/datasheet-assistant/answer.jpg',
        caption: 'The answer, with its line marked',
        alt: 'The question “What is the I2C address when SDO is connected to GND?” is answered with 0x76, and the matching line on page 32 of the BME280 datasheet is marked in yellow.',
      },
      {
        src: '/projects/datasheet-assistant/not-found.jpg',
        caption: 'No guessing when it isn’t there',
        alt: 'The question “Does it have an Ethernet interface?” gets the reply “Not found in this datasheet”.',
      },
      {
        src: '/projects/datasheet-assistant/private.jpg',
        caption: 'Private mode sends nothing to AI',
        alt: 'Private is on. The supply voltage is shown as 2.3 V minimum, 3.3 V typical and 5.5 V maximum, and its table row is marked in the PDF.',
      },
      {
        src: '/projects/datasheet-assistant/reading.jpg',
        caption: 'Ask while it is still reading',
        alt: 'The DS3231 datasheet is open next to a question box, with a bar that says “Reading page 18 of 20. You can already ask.”',
      },
      {
        src: '/projects/datasheet-assistant/phone.jpg',
        caption: 'Works on a phone too',
        alt: 'The app on a phone, answering that the DS3231 is accurate to ±2 ppm from 0 to 40 °C, from page 1.',
      },
    ],
  },
  {
    name: 'Chip Code Assistant',
    where: 'LLM fine-tuning',
    summary:
      'A small language model, fine-tuned to turn a plain description of a circuit into Verilog, the language used to design chips. A simulator runs each answer to check that the circuit works.',
    tools: ['Hugging Face', 'QLoRA', 'Verilog'],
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
    items: ['RAG', 'Transformers', 'Embeddings', 'Hugging Face', 'LLM evaluation'],
  },
  {
    group: 'Data',
    items: ['Python', 'pandas', 'NumPy', 'scikit-learn', 'Matplotlib', 'Seaborn', 'Dashboards'],
  },
  {
    group: 'Databases',
    resume: ['PostgreSQL', 'MySQL'],
    items: ['SQL', 'PostgreSQL', 'MySQL', 'pgvector'],
  },
  {
    group: 'Web',
    items: ['Next.js', 'React', 'JavaScript', 'HTML, Tailwind CSS', 'TypeScript', 'Node.js', 'REST APIs', '3D design'],
  },
  {
    group: 'Mobile',
    items: ['React Native', 'Kotlin', 'Swift', 'Bluetooth'],
  },
  {
    group: 'Tools',
    items: ['Git', 'GitHub', 'Kaggle', 'Vercel'],
  },
]

/** Shown under the skills. Move a name into SKILLS once you have built something with it. */
export const EXPLORING = ['AI agents', 'MCP', 'LoRA fine-tuning', 'On-device LLMs']

/** Leave a value empty to hide that link. */
export const CONTACT = {
  email: 'pradhankgourav@gmail.com',
  phone: '',
  github: 'https://github.com/gpradhan07',
  linkedin: 'https://www.linkedin.com/in/gourav07/',
}

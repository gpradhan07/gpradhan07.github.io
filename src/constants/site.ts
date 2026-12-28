/**
 * The wordmark is split so each half can carry its own colour.
 * Rendered side by side with no space between them.
 */

/** Leading half — rendered in the primary colour (#FAFAFA). */
export const SITE_NAME_LEAD = 'Port'

/** Trailing half, including the mark — rendered in the accent colour (#22D3EE). */
export const SITE_NAME_TAIL = 'folio.'

/** Whole wordmark, for page titles, alt text and anywhere unstyled. */
export const SITE_NAME = `${SITE_NAME_LEAD}${SITE_NAME_TAIL}`

/** Eyebrow above the hero greeting, joined with ` // `. */
export const HERO_EYEBROW = ['Gourav', 'Data Scientist', 'Bangalore']

/**
 * Cycled by the hero typewriter. English leads because it is the site's
 * language; the rest rotate after it. Order here is the display order.
 */
export const GREETINGS = [
  {
    country: 'United States',
    language: 'English',
    text: 'Hi, I am Gourav!',
  },
  {
    country: 'India',
    language: 'Hindi',
    text: 'नमस्ते, मैं गौरव हूँ!',
  },
  {
    country: 'Germany',
    language: 'German',
    text: 'Hallo, ich bin Gourav!',
  },
  {
    country: 'Spain',
    language: 'Spanish',
    text: '¡Hola, soy Gourav!',
  },
  {
    country: 'Japan',
    language: 'Japanese',
    text: 'こんにちは、グーラヴです！',
  },
]

/**
 * Contents of the hero code card. Everything shown in the window comes from
 * here — the component only supplies the syntax colouring.
 */
export const CODE_CARD = {
  filename: 'info.py',
  className: 'Gourav Pradhan',
  bases: ['DataScientist', 'DataEngineer'],
  docstring: [
    'Developer bridging the gap between',
    'models and production, architecting',
    'scalable data & ML pipelines.',
  ],
  role: 'Data Scientist / Data Engineer',
  base: 'Bangalore, Karnataka',
  years: 3,
  mission: 'From messy data to reliable predictions, at scale.',
}

/** Bottom-left strip of the hero. Second line renders dimmer. */
export const LOCATION = {
  line1: 'Based in Bangalore,',
  line2: 'Karnataka',
}

/** Bottom-right strip of the hero. Second line renders dimmer. */
export const ROLE = {
  line1: 'Data Scientist,',
  line2: '& Data Engineer',
}

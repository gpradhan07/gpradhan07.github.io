/** Matplotlib's viridis, sampled every 0.1. Low loss is purple, high is yellow. */
export const VIRIDIS = [
  '#440154',
  '#482878',
  '#3e4989',
  '#31688e',
  '#26828e',
  '#1f9e89',
  '#35b779',
  '#6ece58',
  '#b5de2b',
  '#dfe318',
  '#fde725',
] as const

const RGB = VIRIDIS.map((hex) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255),
)

/** GLSL `vec3 viridis(float t)` built from the same stops as the CSS bands. */
export const VIRIDIS_GLSL = `
vec3 viridis(float t) {
  float x = clamp(t, 0.0, 1.0) * 10.0;
  vec3 c = vec3(${RGB[0].map((n) => n.toFixed(4)).join(',')});
  ${RGB.slice(1)
    .map(
      (c, i) =>
        `c = mix(c, vec3(${c.map((n) => n.toFixed(4)).join(',')}), clamp(x - ${i}.0, 0.0, 1.0));`,
    )
    .join('\n  ')}
  return c;
}`

/** Red, green and blue from 0 to 255. */
export function rgb(t: number) {
  const x = Math.min(1, Math.max(0, t)) * 10
  const i = Math.min(9, Math.floor(x))
  return RGB[i].map((n, k) => Math.round((n + (RGB[i + 1][k] - n) * (x - i)) * 255))
}

/** CSS colour for a loss value; matches the shader exactly. */
export const viridis = (t: number) => `rgb(${rgb(t).join(' ')})`

export const vertexShader = `attribute vec2 a_pos; void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }`;

export const fragmentShader = `
precision mediump float;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_vel;
uniform vec3 u_accent;
uniform float u_dark;
uniform vec2 u_ripplePos;
uniform float u_rippleTime;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);
  vec2 m = (u_mouse - 0.5 * u_res) / min(u_res.x, u_res.y);
  vec2 rp = (u_ripplePos - 0.5 * u_res) / min(u_res.x, u_res.y);

  // Click shockwave optical ripple
  float rDist = length(p - rp);
  float rWave = exp(-abs(rDist - u_rippleTime * 1.45) * 14.0) * exp(-u_rippleTime * 2.2);
  vec2 rippleOffset = normalize(p - rp + 0.0001) * rWave * 0.06;

  // Mouse optical lens refraction
  float dist = length(p - m);
  float lens = exp(-dist * 2.4) * (0.14 + u_vel * 0.16);
  vec2 distorted = p + normalize(p - m + 0.0001) * lens * 0.16 + rippleOffset;

  float t = u_time * 0.14;
  float n1 = noise(distorted * 2.3 + vec2(t, -t * 0.65));
  float n2 = noise(distorted * 4.4 - vec2(t * 0.75, t * 1.05) + n1 * 0.85);

  // Light Editorial Glass Caustics
  vec3 lightBase = vec3(0.961, 0.957, 0.941);
  vec3 lightCaustic = mix(vec3(0.91, 0.92, 0.95), u_accent * 0.35 + vec3(0.72), n2);
  vec3 lightCol = mix(lightBase, lightCaustic, 0.24 * n2 + 0.14 * exp(-dist * 2.0));
  // Subtle prism dispersion in light mode
  vec3 prism = vec3(
    exp(-length(p - m - vec2(0.018, 0.0)) * 3.0),
    exp(-length(p - m) * 3.0),
    exp(-length(p - m + vec2(0.018, 0.0)) * 3.0)
  );
  lightCol -= prism * 0.028;
  lightCol += vec3(0.15, 0.32, 0.95) * rWave * 0.10;

  // Darkroom Obsidian Glow
  vec3 darkBase = vec3(0.031, 0.031, 0.039);
  vec3 darkCol = darkBase + u_accent * (0.16 * n2 + 0.13 * exp(-dist * 1.9)) + prism * (0.045 + u_vel * 0.04);
  darkCol += vec3(1.0, 0.28, 0.16) * rWave * 0.22;

  vec3 col = mix(lightCol, darkCol, u_dark);
  float grain = (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * mix(0.014, 0.024, u_dark);
  gl_FragColor = vec4(col + grain, 1.0);
}
`;

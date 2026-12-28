/**
 * Slow, silky light behind a cover. It holds two palettes and washes from the first to the second, from the centre
 * outwards, as `mix` goes from 0 to 1. Drawn small and scaled up (it has no fine detail), so it costs very little.
 * Returns null without WebGL, and the stage's CSS gradient shows instead.
 */
/** Shadow, body, glow, highlight. */
export type Palette = [string, string, string, string];
const VERTEX = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const FRAGMENT = `
precision highp float;
uniform vec2 size; uniform float t; uniform float amount; uniform vec3 one[4]; uniform vec3 two[4];
vec3 light(vec3 shadow, vec3 body, vec3 glow, vec3 high, float a, float b, float c){
  vec3 colour = mix(shadow, body, a);
  colour = mix(colour, glow, b * .78);
  return mix(colour, high, c * .42);
}
void main(){
  vec2 uv = gl_FragCoord.xy / size;
  vec2 p = (uv - .5) * vec2(size.x / size.y, 1.) * 1.5;
  float d = length(p * vec2(.82, 1.));
  for (float i = 1.; i < 5.; i++) {
    p.x += .42 / i * sin(i * 1.55 * p.y + t * .34 + i * 1.7);
    p.y += .36 / i * cos(i * 1.35 * p.x + t * .27 + i * 2.3);
  }
  float a = smoothstep(.05, .95, .5 + .5 * sin(p.x * 1.7 + p.y * 1.2));
  float b = pow(.5 + .5 * sin(p.y * 2.1 - p.x * 1.1 + 1.2), 2.6);
  float c = pow(.5 + .5 * cos(p.x * 1.9 + p.y * .6 - .8), 5.);
  float front = amount * 2.1;
  vec3 colour = mix(light(one[0], one[1], one[2], one[3], a, b, c), light(two[0], two[1], two[2], two[3], a, b, c), smoothstep(front, front - .75, d));
  gl_FragColor = vec4(colour, 1.);
}`;
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

export function createLightField(canvas: HTMLCanvasElement, one: Palette, two: Palette) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, preserveDrawingBuffer: true, powerPreference: "low-power" });
  if (!gl) return null;
  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return shader;
  };
  const program = gl.createProgram()!;
  gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const [size, time, amount] = [at("size"), at("t"), at("amount")];
  gl.uniform3fv(at("one"), one.flatMap(rgb));
  gl.uniform3fv(at("two"), two.flatMap(rgb));
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.uniform2f(size, canvas.width, canvas.height);
  return (seconds: number, mix: number) => {
    gl.uniform1f(time, seconds);
    gl.uniform1f(amount, mix);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

import { useEffect, useRef } from 'react'
import { useReduced } from '../lib/useReduced'

export type OrbState = 'idle' | 'listening' | 'thinking'

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`

/*
  A ring of luminous filaments. Each filament is a circle whose radius is pushed around
  by slow noise; adding them up gives the plasma look. Energy makes it swell and flare
  (listening), tight pulls it in and speeds it up (thinking).
*/
const FRAG = `
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform float u_energy;
uniform float u_tight;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float ring(float a, float t, float seed){
  vec2 c = vec2(cos(a), sin(a)) * 1.25;
  return noise(c * 1.7 + vec2(seed * 7.3 + t, seed * 3.1 - t * 0.7)) - 0.5;
}
vec3 tint(float i){
  if (i < 0.5) return vec3(0.30, 0.56, 1.00);
  if (i < 1.5) return vec3(0.52, 0.80, 1.00);
  if (i < 2.5) return vec3(1.00, 0.70, 0.52);
  if (i < 3.5) return vec3(0.60, 0.50, 1.00);
  if (i < 4.5) return vec3(0.92, 0.96, 1.00);
  if (i < 5.5) return vec3(0.28, 0.82, 0.95);
  return vec3(1.00, 0.62, 0.70);
}
void main(){
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);
  float r = length(uv);
  float a = atan(uv.y, uv.x);
  float R = mix(0.27, 0.185, u_tight) * (1.0 + 0.03 * sin(u_time * 0.9)) + u_energy * 0.028;
  vec3 col = vec3(0.0);
  for (int k = 0; k < 7; k++){
    float i = float(k);
    float dir = mod(i, 2.0) < 1.0 ? 1.0 : -1.0;
    float sp = (0.16 + 0.06 * i) * (1.0 + 1.8 * u_tight + 0.7 * u_energy);
    float rot = u_time * (0.09 + 0.045 * i) * dir * (1.0 + 2.4 * u_tight);
    float aa = a + rot + i * 0.9;
    // Two octaves of noise around the ring push each filament in and out.
    float n = ring(aa, u_time * sp, i) + 0.5 * ring(aa * 2.0 + 1.7, u_time * sp * 1.3, i + 11.0);
    float amp = (0.055 + 0.012 * i) * (1.0 + 1.5 * u_energy) * mix(1.0, 0.3, u_tight);
    float Ri = R * (0.84 + 0.035 * i) + n * amp;
    float d = abs(r - Ri);
    float w = 0.0021 + 0.0004 * i;
    // Brightness varies along each filament, so it breaks into moving arcs.
    float arc = 0.18 + 0.82 * smoothstep(-0.12, 0.2, ring(aa - 2.0, u_time * sp * 0.8, i + 23.0));
    float core = pow(w / (d + w * 0.5), 1.45) * 0.5;
    float halo = 0.0065 / (d + 0.02) * 0.7;
    col += tint(i) * (core + halo) * arc;
  }
  col += vec3(0.2, 0.4, 0.95) * exp(-r * r * 26.0) * 0.12 * (1.0 + u_energy);
  col *= smoothstep(0.5, 0.32, r);
  col = 1.0 - exp(-col * 1.15);
  float alpha = clamp(max(col.r, max(col.g, col.b)), 0.0, 1.0);
  gl_FragColor = vec4(col, alpha);
}
`

interface Props {
  state: OrbState
  className?: string
}

/** The living orb for the AI moment. WebGL, with a CSS fallback. */
export function Orb({ state, className = '' }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const stateRef = useRef(state)
  stateRef.current = state
  const reduced = useReduced()

  useEffect(() => {
    const el = canvas.current
    if (!el) return
    const gl = el.getContext('webgl', { premultipliedAlpha: true, antialias: false, alpha: true })
    if (!gl) {
      el.dataset.fallback = 'true'
      return
    }
    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!
      gl.shaderSource(sh, src)
      gl.compileShader(sh)
      return sh
    }
    const prog = gl.createProgram()!
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT))
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      el.dataset.fallback = 'true'
      return
    }
    gl.useProgram(prog)
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'p')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const uRes = gl.getUniformLocation(prog, 'u_res')
    const uTime = gl.getUniformLocation(prog, 'u_time')
    const uEnergy = gl.getUniformLocation(prog, 'u_energy')
    const uTight = gl.getUniformLocation(prog, 'u_tight')

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      el.width = Math.max(2, Math.round(el.clientWidth * dpr))
      el.height = Math.max(2, Math.round(el.clientHeight * dpr))
      gl.viewport(0, 0, el.width, el.height)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(el)

    let energy = 0
    let tight = 0
    let raf = 0
    const t0 = performance.now()
    const frame = (now: number) => {
      const t = (now - t0) / 1000
      const s = stateRef.current
      // A stand-in for a voice level: two beating sines, like syllables.
      const voice = 0.3 + 0.7 * Math.abs(Math.sin(t * 5.1) * Math.sin(t * 1.9 + 1.0))
      const eTarget = s === 'listening' ? voice : s === 'thinking' ? 0.25 : 0
      const tTarget = s === 'thinking' ? 1 : 0
      energy += (eTarget - energy) * 0.09
      tight += (tTarget - tight) * 0.05
      gl.uniform2f(uRes, el.width, el.height)
      gl.uniform1f(uTime, t + 12.0)
      gl.uniform1f(uEnergy, energy)
      gl.uniform1f(uTight, tight)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      if (!reduced) raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => {
      // The context is left alive on purpose: React may run this effect twice on the same canvas.
      cancelAnimationFrame(raf)
      ro.disconnect()
      gl.deleteProgram(prog)
      gl.deleteBuffer(buf)
    }
  }, [reduced])

  return (
    <div className={`relative ${className}`}>
      {/* Floor glow under the orb */}
      <div className="absolute inset-x-[18%] bottom-[9%] h-[7%] rounded-[100%] bg-[oklch(0.62_0.16_250/0.5)] blur-[1.25rem]" />
      <canvas ref={canvas} className="orb-canvas absolute inset-0 h-full w-full" aria-hidden />
    </div>
  )
}

/** A tiny, cheap orb for inline use beside the model's words. Pure CSS. */
export function OrbMini({ className = 'h-6 w-6', busy = false }: { className?: string; busy?: boolean }) {
  return (
    <span className={`relative inline-block shrink-0 ${className}`} aria-hidden>
      <span
        className="absolute inset-0 rounded-full"
        style={{
          background: 'conic-gradient(from 0deg, oklch(0.62 0.16 252), oklch(0.82 0.1 230), oklch(0.85 0.1 60), oklch(0.6 0.17 292), oklch(0.62 0.16 252))',
          animation: `spin ${busy ? 1.4 : 7}s linear infinite`,
          filter: 'blur(0.09rem)',
        }}
      />
      <span className="absolute inset-[22%] rounded-full bg-night" />
      <span className="absolute inset-[22%] rounded-full bg-[radial-gradient(circle_at_35%_30%,oklch(0.75_0.12_250/0.7),transparent_60%)]" />
    </span>
  )
}

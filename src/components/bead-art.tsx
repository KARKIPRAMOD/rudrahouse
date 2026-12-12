import type { Kind } from "@/lib/labels";

/**
 * Draws a rudraksha with exactly `mukhi` face lines running pole to pole,
 * projected from a sphere tilted towards the viewer. Pure and deterministic,
 * so it renders identically on the server and the client.
 */

const R = 100;
const TILT = 0.42;
const cosT = Math.cos(TILT);
const sinT = Math.sin(TILT);

function project(lat: number, lon: number) {
  const X = Math.cos(lat) * Math.sin(lon);
  const Y = Math.sin(lat);
  const Z = Math.cos(lat) * Math.cos(lon);
  const y2 = Y * cosT - Z * sinT;
  const z2 = Y * sinT + Z * cosT;
  return { x: X * R, y: -y2 * R, z: z2 };
}

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f = (n: number) => n.toFixed(1);

function groovePaths(mukhi: number, rotation: number) {
  const paths: string[] = [];
  const steps = 40;
  for (let k = 0; k < mukhi; k++) {
    const lon = rotation + (2 * Math.PI * k) / mukhi;
    let d = "";
    let drawing = false;
    for (let i = 0; i <= steps; i++) {
      // Stop just short of the poles so lines meet at the hole, not through it.
      const lat = -Math.PI / 2 + 0.12 + ((Math.PI - 0.24) * i) / steps;
      const p = project(lat, lon);
      if (p.z > 0.02) {
        d += `${drawing ? "L" : "M"}${f(p.x)} ${f(p.y)}`;
        drawing = true;
      } else drawing = false;
    }
    if (d) paths.push(d);
  }
  return paths;
}

function bumps(mukhi: number, rotation: number) {
  const rand = mulberry32(mukhi * 7919 + 13);
  const faces = Math.max(mukhi, 1);
  const perFace = Math.max(4, Math.round(60 / faces));
  const out: { x: number; y: number; r: number; z: number }[] = [];
  for (let k = 0; k < faces; k++) {
    for (let j = 0; j < perFace; j++) {
      const lonOffset = (0.18 + rand() * 0.64) * ((2 * Math.PI) / faces);
      const lat = (rand() * 2 - 1) * 1.25;
      const p = project(lat, rotation + (2 * Math.PI * k) / faces + lonOffset);
      if (p.z > 0.08) out.push({ ...p, r: (3 + rand() * 4.5) * (0.45 + 0.55 * p.z) });
    }
  }
  return out.sort((a, b) => a.z - b.z);
}

function Defs() {
  return (
    <defs>
      <radialGradient id="rh-bead" cx="38%" cy="30%" r="75%">
        <stop offset="0%" stopColor="#c27a45" />
        <stop offset="45%" stopColor="#8a4321" />
        <stop offset="85%" stopColor="#4a2110" />
        <stop offset="100%" stopColor="#2b130a" />
      </radialGradient>
      <radialGradient id="rh-small" cx="35%" cy="30%" r="80%">
        <stop offset="0%" stopColor="#b8703e" />
        <stop offset="70%" stopColor="#6e3418" />
        <stop offset="100%" stopColor="#3a1a0c" />
      </radialGradient>
      <linearGradient id="rh-silver" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#f2f1ee" />
        <stop offset="100%" stopColor="#9a9894" />
      </linearGradient>
    </defs>
  );
}

function SingleBead({ mukhi, rotation }: { mukhi: number; rotation: number }) {
  const grooves = groovePaths(mukhi, rotation);
  const dots = bumps(mukhi, rotation);
  const pole = project(Math.PI / 2, 0);
  return (
    <g>
      <ellipse cx="6" cy="112" rx="78" ry="9" fill="#1e1712" opacity="0.18" />
      <circle r={R} fill="url(#rh-bead)" />
      {dots.map((d, i) => (
        <g key={i}>
          <circle cx={f(d.x)} cy={f(d.y)} r={f(d.r)} fill="#3d1b0b" opacity={0.25 + 0.45 * d.z} />
          <circle cx={f(d.x - d.r * 0.3)} cy={f(d.y - d.r * 0.35)} r={f(d.r * 0.45)} fill="#d8955f" opacity={0.18 + 0.3 * d.z} />
        </g>
      ))}
      {grooves.map((d, i) => (
        <g key={i} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d={d} stroke="#e0a774" strokeWidth="1.4" opacity="0.35" transform="translate(1.6 1.2)" />
          <path d={d} stroke="#1f0d05" strokeWidth="3.6" opacity="0.92" />
        </g>
      ))}
      <ellipse cx={f(pole.x)} cy={f(pole.y)} rx="7" ry={f(7 * sinT + 1)} fill="#140804" />
      <circle r={R} fill="none" stroke="#1e1712" strokeOpacity="0.35" strokeWidth="1.5" />
    </g>
  );
}

function SmallBead({ x, y, r, capped }: { x: number; y: number; r: number; capped?: boolean }) {
  return (
    <g transform={`translate(${f(x)} ${f(y)})`}>
      <circle r={r} fill="url(#rh-small)" />
      <path d={`M0 ${-r * 0.85} Q ${r * 0.35} 0 0 ${r * 0.85}`} stroke="#1f0d05" strokeWidth={r * 0.14} fill="none" opacity="0.7" />
      {capped && (
        <>
          <ellipse cx="0" cy={-r * 0.92} rx={r * 0.55} ry={r * 0.18} fill="url(#rh-silver)" />
          <ellipse cx="0" cy={r * 0.92} rx={r * 0.55} ry={r * 0.18} fill="url(#rh-silver)" />
        </>
      )}
    </g>
  );
}

function Strand({ count, rx, ry, r, capped, tassel }: { count: number; rx: number; ry: number; r: number; capped?: boolean; tassel?: boolean }) {
  const beads = Array.from({ length: count }, (_, i) => {
    const a = Math.PI / 2 + ((2 * Math.PI) * (i + 0.5)) / count;
    return { x: Math.cos(a) * rx, y: Math.sin(a) * ry - (tassel ? 12 : 0) };
  }).sort((a, b) => a.y - b.y);
  return (
    <g>
      <ellipse cx="0" cy={-(tassel ? 12 : 0)} rx={rx} ry={ry} fill="none" stroke="#7a2a1c" strokeWidth="1.2" opacity="0.6" />
      {beads.map((b, i) => (
        <SmallBead key={i} x={b.x} y={b.y} r={r} capped={capped} />
      ))}
      {tassel && (
        <g>
          <SmallBead x={0} y={ry - 12 + r * 1.8} r={r * 1.35} />
          <path d={`M-9 ${ry + r * 3} L-14 ${ry + 52} L14 ${ry + 52} L9 ${ry + r * 3} Z`} fill="#b3261e" />
          {Array.from({ length: 9 }, (_, i) => (
            <line key={i} x1={-11 + i * 2.75} y1={ry + 30} x2={-14 + i * 3.5} y2={ry + 54} stroke="#7d1812" strokeWidth="0.8" />
          ))}
        </g>
      )}
    </g>
  );
}

export function BeadArt({
  mukhi,
  kind = "BEAD",
  rotation = 0.35,
  className,
  title,
}: {
  mukhi: number;
  kind?: Kind;
  rotation?: number;
  className?: string;
  title?: string;
}) {
  return (
    <svg viewBox="-125 -125 250 250" className={className} role="img" aria-label={title ?? `${mukhi} mukhi rudraksha`}>
      <Defs />
      {kind === "BEAD" && <SingleBead mukhi={mukhi} rotation={rotation} />}
      {kind === "MALA" && <Strand count={40} rx={84} ry={70} r={8} tassel />}
      {kind === "BRACELET" && <Strand count={21} rx={80} ry={56} r={11.5} capped />}
    </svg>
  );
}

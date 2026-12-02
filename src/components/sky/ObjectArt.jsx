import { memo, useId, useMemo } from 'react';
import { OBJECT_TYPES } from '../../services/models';

// Детерминированная «иллюстрация» объекта: одна и та же картинка для одного M-номера
function createRandom(seed) {
  let s = seed * 7919 + 104729;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const STAR_COLORS = ['#ffffff', '#cfe0ff', '#ffe7b8', '#b9d4ff', '#fff4dd'];

function backgroundStars(rand, count = 34) {
  return Array.from({ length: count }, (_, i) => (
    <circle key={`bg${i}`} cx={rand() * 200} cy={rand() * 200} r={rand() * 0.9 + 0.2} fill="#fff" opacity={rand() * 0.6 + 0.15} />
  ));
}

function Galaxy({ rand, id, color, subtype }) {
  const tilt = 0.32 + rand() * 0.55;
  const angle = rand() * 180;
  const spiral = subtype === 'S' || subtype === 'SB';
  const dots = [];
  if (spiral) {
    [0, Math.PI].forEach((offset, arm) => {
      for (let i = 0; i < 70; i += 1) {
        const theta = i * 0.11;
        const r = 7 * Math.exp(0.3 * theta);
        if (r > 78) break;
        const jitter = () => (rand() - 0.5) * (4 + r * 0.12);
        dots.push(
          <circle
            key={`${arm}-${i}`}
            cx={100 + r * Math.cos(theta + offset) + jitter()}
            cy={100 + r * Math.sin(theta + offset) + jitter()}
            r={rand() * 1.6 + 0.5}
            fill={i % 5 === 0 ? color : '#dfe6ff'}
            opacity={Math.max(0.15, 0.9 - r / 90)}
          />,
        );
      }
    });
  }
  const core = subtype === 'E' ? 46 : subtype === 'I' ? 34 : 22;
  return (
    <g transform={`rotate(${angle} 100 100) translate(0 ${100 - 100 * tilt}) scale(1 ${tilt})`}>
      <ellipse cx="100" cy="100" rx={subtype === 'E' ? 60 : 82} ry={subtype === 'E' ? 52 : 82} fill={`url(#${id}-halo)`} />
      {subtype === 'SB' && <rect x="72" y="96" width="56" height="8" rx="4" fill={`url(#${id}-core)`} opacity="0.8" />}
      {subtype === 'L' && <ellipse cx="100" cy="100" rx="78" ry="10" fill={`url(#${id}-core)`} opacity="0.5" />}
      {subtype === 'I' && (
        <g filter={`url(#${id}-blur)`} opacity="0.85">
          <path d="M60 100 Q100 70 140 100" stroke="#ff6b5c" strokeWidth="6" fill="none" />
          <path d="M70 108 Q100 140 132 104" stroke="#ff9a7a" strokeWidth="4" fill="none" />
        </g>
      )}
      {dots}
      <ellipse cx="100" cy="100" rx={core} ry={core * (subtype === 'I' ? 0.4 : 1)} fill={`url(#${id}-core)`} />
    </g>
  );
}

function Globular({ rand, id }) {
  const stars = Array.from({ length: 280 }, (_, i) => {
    const r = Math.pow(rand(), 2.1) * 70;
    const a = rand() * Math.PI * 2;
    return (
      <circle key={i} cx={100 + r * Math.cos(a)} cy={100 + r * Math.sin(a)} r={rand() * 1.1 + 0.35}
        fill={STAR_COLORS[i % STAR_COLORS.length]} opacity={0.95 - r / 110} />
    );
  });
  return (
    <g>
      <circle cx="100" cy="100" r="62" fill={`url(#${id}-halo)`} />
      {stars}
      <circle cx="100" cy="100" r="18" fill={`url(#${id}-core)`} />
    </g>
  );
}

function OpenCluster({ rand, id }) {
  const count = 26 + Math.floor(rand() * 18);
  return (
    <g>
      {Array.from({ length: count }, (_, i) => {
        const r = Math.sqrt(rand()) * 72;
        const a = rand() * Math.PI * 2;
        const size = rand() > 0.82 ? rand() * 2 + 2.2 : rand() * 1.4 + 0.6;
        const x = 100 + r * Math.cos(a);
        const y = 100 + r * Math.sin(a);
        return (
          <g key={i}>
            {size > 2 && <circle cx={x} cy={y} r={size * 3.2} fill={`url(#${id}-glow)`} />}
            <circle cx={x} cy={y} r={size} fill={STAR_COLORS[Math.floor(rand() * STAR_COLORS.length)]} />
          </g>
        );
      })}
    </g>
  );
}

function Planetary({ rand, id, color }) {
  const tilt = 0.6 + rand() * 0.35;
  const angle = rand() * 180;
  return (
    <g transform={`rotate(${angle} 100 100)`}>
      <ellipse cx="100" cy="100" rx="58" ry={58 * tilt} fill={`url(#${id}-halo)`} />
      <ellipse cx="100" cy="100" rx="40" ry={40 * tilt} fill="none" stroke={color} strokeWidth="13" opacity="0.75" filter={`url(#${id}-blur-sm)`} />
      <ellipse cx="100" cy="100" rx="40" ry={40 * tilt} fill="none" stroke="#ff8aa0" strokeWidth="4" opacity="0.6" filter={`url(#${id}-blur-sm)`} />
      <ellipse cx="100" cy="100" rx="30" ry={30 * tilt} fill="#7fb9ff" opacity="0.18" />
      <circle cx="100" cy="100" r="2.4" fill="#fff" />
    </g>
  );
}

function Nebula({ rand, id }) {
  const palette = ['#ff5c8a', '#b05cff', '#5ce1e6', '#ff8f5c', '#ff4f6d'];
  return (
    <g>
      <g filter={`url(#${id}-blur)`}>
        {Array.from({ length: 7 }, (_, i) => (
          <circle key={i} cx={55 + rand() * 90} cy={55 + rand() * 90} r={22 + rand() * 30}
            fill={palette[Math.floor(rand() * palette.length)]} opacity={0.32 + rand() * 0.3} />
        ))}
      </g>
      <path d={`M${30 + rand() * 30} ${80 + rand() * 40} Q100 ${60 + rand() * 80} ${150 + rand() * 30} ${80 + rand() * 40}`}
        stroke="#05060d" strokeWidth="9" fill="none" opacity="0.55" filter={`url(#${id}-blur-sm)`} />
      {Array.from({ length: 10 }, (_, i) => (
        <circle key={`s${i}`} cx={40 + rand() * 120} cy={40 + rand() * 120} r={rand() * 1.4 + 0.6} fill="#fff" />
      ))}
    </g>
  );
}

function Remnant({ rand, id }) {
  return (
    <g>
      <ellipse cx="100" cy="100" rx="56" ry="44" fill={`url(#${id}-halo)`} />
      <g filter={`url(#${id}-blur-sm)`}>
        {Array.from({ length: 22 }, (_, i) => {
          const a = rand() * Math.PI * 2;
          const r1 = 10 + rand() * 20;
          const r2 = 40 + rand() * 22;
          return (
            <path key={i}
              d={`M${100 + r1 * Math.cos(a)} ${100 + r1 * Math.sin(a)} Q${100 + r2 * Math.cos(a + 0.4)} ${100 + r2 * Math.sin(a + 0.4)} ${100 + r2 * Math.cos(a)} ${100 + r2 * Math.sin(a) * 0.8}`}
              stroke={i % 2 ? '#ff9a5c' : '#5ce1e6'} strokeWidth={1 + rand() * 2} fill="none" opacity={0.5 + rand() * 0.4} />
          );
        })}
      </g>
      <circle cx="100" cy="100" r="2.2" fill="#fff" />
    </g>
  );
}

function Stars({ rand, id }) {
  const count = 3 + Math.floor(rand() * 4);
  return (
    <g>
      {Array.from({ length: count }, (_, i) => {
        const x = 55 + rand() * 90;
        const y = 55 + rand() * 90;
        const s = 6 + rand() * 10;
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={s * 1.6} fill={`url(#${id}-glow)`} />
            <path d={`M${x - s * 1.8} ${y} H${x + s * 1.8} M${x} ${y - s * 1.8} V${y + s * 1.8}`} stroke="#fff" strokeWidth="0.6" opacity="0.7" />
            <circle cx={x} cy={y} r={1.8 + rand()} fill="#fff" />
          </g>
        );
      })}
    </g>
  );
}

const RENDERERS = {
  galaxy: Galaxy, globular: Globular, open: OpenCluster, planetary: Planetary,
  nebula: Nebula, remnant: Remnant, other: Stars,
};

export const ObjectArt = memo(function ObjectArt({ object, className = '' }) {
  const id = `art${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const color = OBJECT_TYPES[object.type]?.color ?? '#fff';
  const Renderer = RENDERERS[object.type] ?? Stars;

  const content = useMemo(() => {
    const rand = createRandom(object.messier);
    return (
      <>
        {backgroundStars(rand)}
        <Renderer rand={rand} id={id} color={color} subtype={object.subtype} />
      </>
    );
  }, [object.messier, object.subtype, id, color, Renderer]);

  return (
    <svg className={`object-art ${className}`} viewBox="0 0 200 200" role="img" aria-label={`Иллюстрация ${object.title}`}>
      <defs>
        <radialGradient id={`${id}-bg`} cx="50%" cy="50%" r="70%">
          <stop offset="0%" stopColor={color} stopOpacity="0.16" />
          <stop offset="100%" stopColor="#05060d" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-halo`}>
          <stop offset="0%" stopColor={color} stopOpacity="0.55" />
          <stop offset="60%" stopColor={color} stopOpacity="0.12" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-core`}>
          <stop offset="0%" stopColor="#fffaf0" stopOpacity="1" />
          <stop offset="35%" stopColor="#ffe8c2" stopOpacity="0.7" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0%" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <filter id={`${id}-blur`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="11" /></filter>
        <filter id={`${id}-blur-sm`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4" /></filter>
      </defs>
      <rect width="200" height="200" fill="#070814" />
      <rect width="200" height="200" fill={`url(#${id}-bg)`} />
      {content}
    </svg>
  );
});

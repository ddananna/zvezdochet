import { memo, useMemo } from 'react';

export const Starfield = memo(function Starfield() {
  const stars = useMemo(() => {
    let s = 42;
    const rand = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    return Array.from({ length: 170 }, (_, i) => ({
      id: i,
      x: rand() * 100,
      y: rand() * 100,
      r: rand() * 1.1 + 0.25,
      o: rand() * 0.6 + 0.2,
      d: (rand() * 6 + 3).toFixed(1),
      twinkle: rand() > 0.7,
    }));
  }, []);

  return (
    <div className="starfield" aria-hidden="true">
      <div className="starfield__nebula starfield__nebula--a" />
      <div className="starfield__nebula starfield__nebula--b" />
      <svg width="100%" height="100%">
        {stars.map((st) => (
          <circle key={st.id} cx={`${st.x}%`} cy={`${st.y}%`} r={st.r} fill="#fff" opacity={st.o}
            className={st.twinkle ? 'twinkle' : undefined} style={st.twinkle ? { animationDuration: `${st.d}s` } : undefined} />
        ))}
      </svg>
    </div>
  );
});

// The light the glass refracts: four slow, heavily blurred pools of ballroom
// colour (crimson, champagne, rose, a cool teal) over a pale canvas. Fixed to the
// viewport so every glass layer on every screen has colour behind it.
const ORBS: { color: string; size: string; top: string; left: string; anim: string; dur: number; o: number }[] = [
  { color: '#E2304E', size: '62vmax', top: '-22vmax', left: '-18vmax', anim: 'ovila-drift-a', dur: 26, o: 0.55 },
  { color: '#F4B23E', size: '52vmax', top: '-10vmax', left: '58vw', anim: 'ovila-drift-b', dur: 31, o: 0.5 },
  { color: '#F48FB1', size: '48vmax', top: '48vh', left: '52vw', anim: 'ovila-drift-c', dur: 29, o: 0.5 },
  { color: '#2BA7B5', size: '44vmax', top: '62vh', left: '-16vmax', anim: 'ovila-drift-b', dur: 34, o: 0.38 },
];

export function Backdrop() {
  return (
    <div aria-hidden style={{ position: 'fixed', inset: 0, overflow: 'hidden', background: '#EFE9F0', zIndex: 0, pointerEvents: 'none' }}>
      {ORBS.map((o, i) => (
        <div
          key={i}
          className="ovila-orb"
          style={{
            width: o.size, height: o.size, top: o.top, left: o.left, background: o.color, opacity: o.o,
            animation: `${o.anim} ${o.dur}s cubic-bezier(0.45,0,0.55,1) infinite`,
          }}
        />
      ))}
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(250,247,251,0.22)' }} />
    </div>
  );
}

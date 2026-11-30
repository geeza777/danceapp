// Liquid glass on the web: real backdrop blur, a specular sheen and a slow light
// drift on the backdrop. React Native Web has no backdrop-filter style, so the
// blur is applied by attribute (dataSet={{ glass: ... }} renders data-glass).
const CSS = `
html, body, #root { background: #EFE9F0; }
[data-glass] {
  -webkit-backdrop-filter: blur(28px) saturate(185%);
  backdrop-filter: blur(28px) saturate(185%);
  isolation: isolate;
  transition: transform 420ms cubic-bezier(0.32,0.72,0,1), background-color 300ms cubic-bezier(0.32,0.72,0,1), box-shadow 420ms cubic-bezier(0.32,0.72,0,1);
}
[data-glass="thin"] { -webkit-backdrop-filter: blur(16px) saturate(170%); backdrop-filter: blur(16px) saturate(170%); }
[data-glass="ink"] { -webkit-backdrop-filter: blur(20px) saturate(160%); backdrop-filter: blur(20px) saturate(160%); }
[data-glass]::before {
  content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; z-index: 0;
  background: linear-gradient(150deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.10) 34%, rgba(255,255,255,0) 55%, rgba(255,255,255,0.18) 100%);
  opacity: 0.85;
}
[data-glass="ink"]::before { background: linear-gradient(150deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 45%); }
[data-glass="flat"]::before { display: none; }
[data-glass] > * { z-index: 1; }
[data-press]:hover { transform: translateY(-1px); }
[data-press]:active { transform: scale(0.97); }
.ovila-orb { position: absolute; border-radius: 50%; filter: blur(70px); will-change: transform; }
@keyframes ovila-drift-a { 0%,100% { transform: translate3d(0,0,0) scale(1); } 50% { transform: translate3d(6vw,4vh,0) scale(1.08); } }
@keyframes ovila-drift-b { 0%,100% { transform: translate3d(0,0,0) scale(1); } 50% { transform: translate3d(-5vw,6vh,0) scale(0.94); } }
@keyframes ovila-drift-c { 0%,100% { transform: translate3d(0,0,0) scale(1); } 50% { transform: translate3d(4vw,-5vh,0) scale(1.06); } }
@media (prefers-reduced-motion: reduce) {
  .ovila-orb { animation: none !important; }
  [data-glass], [data-press] { transition: none !important; }
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  [data-glass] { background-color: rgba(255,255,255,0.86) !important; }
  [data-glass="ink"] { background-color: rgba(22,16,28,0.94) !important; }
}
`;

let done = false;
export function installGlass() {
  if (done || typeof document === 'undefined') return;
  done = true;
  const el = document.createElement('style');
  el.setAttribute('data-ovila', 'glass');
  el.textContent = CSS;
  document.head.appendChild(el);
}
installGlass();

// T85: entrances that play once per page load (D58). A CSS animation would replay whenever Next shows a page it had
// hidden or the stats dialog reopens, since both come back from display: none. So these use the Web Animations API, and
// `played` remembers each one by its selector.
const played = new Set<string>();

export const FADE = { opacity: [0, 1] };
export const RISE = { opacity: [0, 1], transform: ["translateY(4px)", "none"] };
export const GROW_X = { transform: ["scaleX(0)", "none"] };
export const GROW_Y = { transform: ["scaleY(0)", "none"] };

export const canMove = () => typeof document.body.animate === "function" && !matchMedia("(prefers-reduced-motion: reduce)").matches;

// Plays `keyframes` on every match in `root`, each starting `stagger` ms after the one before. Call it from a layout
// effect, so the end state never paints first.
export function enter(root: Element, selector: string, keyframes: PropertyIndexedKeyframes, duration = 200, stagger = 0) {
  const els = root.querySelectorAll(selector);
  if (!els.length || played.has(selector)) return;
  played.add(selector);
  if (canMove()) els.forEach((el, i) => el.animate(keyframes, { duration, delay: i * stagger, easing: "cubic-bezier(0.23, 1, 0.32, 1)", fill: "backwards" }));
}

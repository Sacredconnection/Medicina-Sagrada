import { gsap } from "gsap";

export function animateTextEntrance(
  scope: HTMLElement,
  selectors: { title: string; description: string; actions: string },
) {
  const media = gsap.matchMedia();
  media.add("(prefers-reduced-motion: no-preference)", () => {
    const entrance = gsap.timeline({ defaults: { ease: "sine.out" } });
    const below = { y: 12, opacity: 0, clipPath: "inset(0 -1rem 12px -1rem)" };
    const revealed = {
      y: 0, opacity: 1, clipPath: "inset(0 -1rem 0px -1rem)",
      clearProps: "transform,opacity,clipPath",
    };
    entrance
      .fromTo(selectors.title, below, { ...revealed, duration: 0.48 })
      .fromTo(selectors.description, below, { ...revealed, duration: 0.8 }, "<50%");
    if (scope.querySelector(selectors.actions)) {
      entrance.fromTo(selectors.actions, below, { ...revealed, duration: 0.75 }, "<50%");
    }
  }, scope);
  return () => media.revert();
}

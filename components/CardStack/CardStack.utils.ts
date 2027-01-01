/**
 * Positions the cards for a given scroll progress: 0 shows the first card, 1 the second, and so on.
 * Sizes are read once in `measure`, so drawing a frame never forces a layout.
 */
export function createStack(section: HTMLElement, stage: HTMLElement) {
  const cards = Array.from(stage.children as HTMLCollectionOf<HTMLElement>);
  let step = 1; // px of scrolling per card
  let depth = 1; // the stylesheet's perspective
  let middle = 0; // from the centre of the stage to the centre of the cards
  let fit = 1; // shrinks everything together when the tallest card does not fit a small screen

  function measure() {
    const style = getComputedStyle(stage);
    const room = stage.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
    step = stage.clientHeight;
    depth = parseFloat(style.perspective);
    middle = cards[0].offsetTop + cards[0].offsetHeight / 2 - step / 2;
    fit = Math.min(1, room / Math.max(...cards.map((card) => card.offsetHeight)));
  }

  function progress() {
    const passed = -section.getBoundingClientRect().top / step;
    return Math.min(Math.max(passed, 0), cards.length - 1);
  }

  function render(at: number) {
    cards.forEach((card, index) => {
      const waiting = Math.min(Math.max(index - at, 0), 1); // 1 = not arrived yet
      const buried = Math.max(at - index, 0); // how many cards are on top

      // cards that cannot be seen are not drawn at all
      card.style.visibility = waiting === 1 || buried >= 3 ? "hidden" : "visible";
      // only the front card can be tapped or reached with the keyboard
      card.inert = Math.round(at) !== index;

      if (waiting) {
        card.style.transform = `translate3d(0, ${waiting * step}px, ${-waiting * 120}px) scale(${fit}) rotateX(${
          waiting * 38
        }deg) rotateZ(${waiting * (index % 2 ? 5 : -5)}deg)`;
      } else {
        // the same perspective worked out in 2D: Safari drops real depth from the snapshots
        // that view transitions animate, which made the cards jump
        const far = depth / (depth + buried * 110);
        const y = far * (middle - buried * 40) - middle;
        card.style.transform = `translate(0, ${y}px) scale(${fit * far})`;
      }
      card.style.opacity = String(Math.max(Math.min(3 - buried, 1), 0));
    });
  }

  return { measure, progress, render };
}

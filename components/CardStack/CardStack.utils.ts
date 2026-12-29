/**
 * Positions the cards for a given scroll progress: 0 shows the first card, 1 the second, and so on.
 * Sizes are read once in `measure`, so drawing a frame never forces a layout.
 */
export function createStack(section: HTMLElement, stage: HTMLElement) {
  const cards = Array.from(stage.children as HTMLCollectionOf<HTMLElement>);
  let step = 1; // px of scrolling per card
  let fit = 1; // shrinks everything together when the tallest card does not fit a small screen

  function measure() {
    const style = getComputedStyle(stage);
    const room = stage.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
    step = stage.clientHeight;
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

      card.style.transform = `translate3d(0, ${waiting * step - buried * 40}px, ${
        -buried * 110 - waiting * 120
      }px) scale(${fit}) rotateX(${waiting * 38}deg) rotateZ(${waiting * (index % 2 ? 5 : -5)}deg)`;
      card.style.opacity = String(Math.max(Math.min(3 - buried, 1), 0));
    });
  }

  return { measure, progress, render };
}

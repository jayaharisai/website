/** The drawing that belongs to a post. */
export type Art = "graph" | "pages" | "curve" | "blocks" | "code" | "waves";

type Cover = { title: string; topic: string; art: Art };

// page, ink and highlight; each post takes the next one
const COLORS = [
  ["#4b47d6", "#ffffff", "#ffb38a"],
  ["#ff7a45", "#1b1030", "#ffe3d3"],
  ["#1b1930", "#f0f0f8", "#938dff"],
  ["#efe9dc", "#1a1820", "#ff7a45"],
  ["#b9b5ff", "#15122b", "#4b47d6"],
  ["#123f3c", "#e9fff8", "#ffcf5a"],
];

/** The page, ink and highlight colour of a post. */
export const postColors = (index: number) => COLORS[index % COLORS.length];

type Draw = (context: CanvasRenderingContext2D, ink: string, accent: string) => void;

// each fills a square of 100 by 100, or that square in the middle of a wider tile
const ART: Record<Art, Draw> = {
  graph(c, ink, accent) {
    const nodes = [[50, 50, 11], [18, 24, 6], [82, 20, 7], [86, 72, 6], [24, 80, 8], [52, 12, 4]];
    c.strokeStyle = ink;
    for (const [x, y] of nodes.slice(1)) line(c, [[50, 50], [x, y]]);
    line(c, [[18, 24], [52, 12], [82, 20]]);
    nodes.forEach(([x, y, r], i) => circle(c, x, y, r, i ? ink : accent));
  },
  pages(c, ink, accent) {
    [0, 1, 2].forEach((i) => {
      c.globalAlpha = 0.35 + i * 0.3;
      box(c, 16 + i * 11, 12 + i * 9, 44, 56, 5, ink);
    });
    c.globalAlpha = 1;
    circle(c, 66, 64, 17, accent);
    c.strokeStyle = accent;
    c.lineWidth = 7;
    line(c, [[77, 76], [90, 90]]);
  },
  curve(c, ink, accent) {
    c.strokeStyle = ink;
    line(c, [[12, 10], [12, 88], [92, 88]]);
    c.strokeStyle = accent;
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(16, 18);
    c.bezierCurveTo(30, 82, 48, 74, 90, 78);
    c.stroke();
    circle(c, 90, 78, 5, ink);
  },
  blocks(c, ink, accent) {
    for (let y = 0; y < 3; y++)
      for (let x = 0; x < 3; x++)
        box(c, 12 + x * 27, 12 + y * 27, 22, 22, 4, x + y === 3 || x + y === 0 ? accent : ink);
  },
  code(c, ink, accent) {
    [[10, 46], [22, 58], [22, 34], [34, 40], [22, 50], [10, 24]].forEach(([x, width], i) => {
      box(c, x, 14 + i * 13, width, 6, 3, i % 3 === 1 ? accent : ink);
    });
  },
  waves(c, ink, accent) {
    for (let i = 0; i < 7; i++) {
      c.strokeStyle = i === 3 ? accent : ink;
      c.beginPath();
      for (let x = 5; x <= 95; x += 3) {
        c.lineTo(x, 20 + i * 10 + Math.sin(x * 0.09 + i * 0.7) * (9 - Math.abs(i - 3)));
      }
      c.stroke();
    }
  },
};

function line(c: CanvasRenderingContext2D, points: number[][]) {
  c.beginPath();
  for (const [x, y] of points) c.lineTo(x, y);
  c.stroke();
}

function circle(c: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}

function box(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
  color: string,
) {
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(x, y, width, height, radius);
  c.fill();
}

/** Draws only the picture of a post, on a square canvas. */
export function drawArt(canvas: HTMLCanvasElement, art: Art, ink: string, accent: string) {
  const c = canvas.getContext("2d")!;
  c.reset();
  c.lineCap = c.lineJoin = "round";
  c.scale(canvas.width / 100, canvas.height / 100);
  c.lineWidth = 2.2;
  ART[art](c, ink, accent);
}

/** Breaks a title into lines that fit. */
function wrap(c: CanvasRenderingContext2D, text: string, width: number) {
  const lines = [""];
  for (const word of text.split(" ")) {
    const longer = `${lines[lines.length - 1]} ${word}`.trim();
    if (c.measureText(longer).width <= width) lines[lines.length - 1] = longer;
    else lines.push(word);
  }
  return lines;
}

/** Draws one post as a group of six tiles, four squares wide and two high. */
export function drawCover(canvas: HTMLCanvasElement, post: Cover, index: number, font: string) {
  const c = canvas.getContext("2d")!;
  const unit = canvas.height / 2;
  const [page, ink, accent] = postColors(index);
  const [otherPage, otherInk, otherAccent] = postColors(index + 2);
  c.reset();
  c.lineCap = c.lineJoin = "round";
  c.textBaseline = "alphabetic";

  const tile = (x: number, y: number, wide: number, color: string, draw: () => void) => {
    c.save();
    c.translate(x * unit, y * unit);
    c.scale(unit / 100, unit / 100);
    c.beginPath();
    c.roundRect(1.5, 1.5, wide * 100 - 3, 97, 3);
    c.clip();
    c.fillStyle = color;
    c.fillRect(0, 0, wide * 100, 100);
    c.lineWidth = 2.2;
    draw();
    c.restore();
  };
  const art = (inks: string, highlight: string, size = 0.74, left = 13) => {
    c.translate(left, 50 - size * 50);
    c.scale(size, size);
    ART[post.art](c, inks, highlight);
  };
  const words = (text: string, size: number, x: number, y: number, color: string) => {
    c.fillStyle = color;
    c.font = `700 ${size}px ${font}`;
    c.letterSpacing = `${-size * 0.035}px`;
    c.fillText(text, x, y);
  };

  // every second group is mirrored, so the rows do not look stamped
  const turned = index % 2 === 1;
  const top = turned ? [2, 0, 1] : [0, 2, 3];
  const bottom = turned ? [2, 3, 0] : [0, 1, 2];

  tile(top[0], 0, 2, page, () => {
    words(post.topic, 9, 12, 20, accent);
    c.font = `700 21px ${font}`;
    c.letterSpacing = "-0.7px";
    const lines = wrap(c, post.title, 174);
    lines.forEach((text, i) => words(text, 21, 12, 87 - (lines.length - 1 - i) * 22, ink));
  });
  tile(top[1], 0, 1, otherPage, () => art(otherInk, otherAccent));
  tile(top[2], 0, 1, accent, () => words(String(index + 1).padStart(2, "0"), 46, 14, 84, page));
  tile(bottom[0], 1, 1, ink, () => art(page, accent));
  tile(bottom[1], 1, 1, page, () => {
    c.globalAlpha = 0.9;
    for (let y = 0; y < 7; y++)
      for (let x = 0; x < 7; x++) circle(c, 14 + x * 12, 14 + y * 12, 1.2 + ((x + y) % 4), accent);
  });
  tile(bottom[2], 1, 2, otherPage, () => {
    c.globalAlpha = 0.25;
    circle(c, 160, 20, 70, otherAccent);
    c.globalAlpha = 1;
    words(post.topic, 15, 104, 88, otherInk);
    art(otherInk, otherAccent, 0.8, 10);
  });
}

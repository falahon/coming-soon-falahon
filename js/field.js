import { SEASON_DAYS, describeDay, growth } from "./launch.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const ROWS = 3;
const PER_ROW = Math.ceil(SEASON_DAYS / ROWS);
const TERRACES = [
  { soil: "back", scale: 0.8 },
  { soil: "middle", scale: 0.9 },
  { soil: "front", scale: 1 },
];

function element(name, attributes) {
  const node = document.createElementNS(SVG_NS, name);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  return node;
}

function measure(width) {
  const compact = width < 768;
  const margin = compact ? 24 : Math.max(48, (width - 1200) / 2 + 24);
  const spacing = (width - margin * 2) / (PER_ROW - 1);
  return {
    width,
    height: compact ? 250 : 332,
    margin,
    spacing,
    sag: compact ? 14 : 34,
    step: compact ? 38 : 54,
    top: compact ? 96 : 132,
    plant: Math.min(0.84, Math.max(0.32, spacing / 62)),
    star: compact ? 0.8 : 1.25,
  };
}

function terraceY(size, row, x) {
  const offset = (x / size.width) * 2 - 1;
  return size.top + row * size.step + size.sag * offset * offset;
}

function terracePath(size, row) {
  const edge = size.top + row * size.step + size.sag;
  const control = edge - size.sag * 2;
  return `M0 ${edge} Q${size.width / 2} ${control} ${size.width} ${edge} V${size.height} H0 Z`;
}

export function createField(figure, caption) {
  const svg = figure.querySelector("svg");
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  const restingCaption = caption.textContent;
  let plants = [];
  let today = -1;
  let pointer = null;
  let frame = 0;

  function plantDay(index, size, layer) {
    const row = Math.floor(index / PER_ROW);
    const column = index % PER_ROW;
    const x = size.margin + column * size.spacing;
    const y = terraceY(size, row, x);
    const grown = growth(index, today);
    const plant = { index, x, y, angle: 0, node: null };

    if (grown === 0) {
      layer.append(element("circle", { class: "seed", cx: x, cy: y + 11, r: size.spacing < 30 ? 2 : 3.5 }));
      return plant;
    }

    const scale = grown * size.plant * TERRACES[row].scale;
    plant.node = element("g", { transform: `translate(${x} ${y + 2})` });
    const sprout = element("use", { href: "#sprout", class: "sprout" });
    sprout.style.setProperty("--order", index);
    const sized = element("g", { transform: `scale(${scale})` });
    sized.append(sprout);
    plant.node.append(sized);
    layer.append(plant.node);
    return plant;
  }

  function render() {
    const size = measure(figure.clientWidth);
    svg.setAttribute("viewBox", `0 0 ${size.width} ${size.height}`);
    svg.setAttribute("height", size.height);
    svg.replaceChildren();
    plants = [];

    TERRACES.forEach(({ soil }, row) => {
      const layer = element("g", { class: `terrace terrace-${soil}` });
      layer.append(element("path", { class: "soil", d: terracePath(size, row) }));
      const end = Math.min(SEASON_DAYS, (row + 1) * PER_ROW);
      for (let index = row * PER_ROW; index < end; index += 1) {
        plants.push(plantDay(index, size, layer));
      }
      svg.append(layer);
    });

    const launch = plants.at(-1);
    svg.append(
      element("use", {
        href: "#star",
        class: "launch-star",
        transform: `translate(${launch.x} ${size.star * 24}) scale(${size.star})`,
      }),
    );
  }

  function sway() {
    let moving = false;
    for (const plant of plants) {
      if (!plant.node) continue;
      let target = 0;
      if (pointer) {
        const distance = plant.x - pointer.x;
        const reach = Math.max(0, 1 - Math.hypot(distance, plant.y - pointer.y) / 170);
        target = Math.sign(distance || 1) * reach * 24;
      }
      plant.angle += (target - plant.angle) * 0.12;
      if (Math.abs(target - plant.angle) > 0.05) moving = true;
      plant.node.setAttribute("transform", `translate(${plant.x} ${plant.y + 2}) rotate(${plant.angle.toFixed(2)})`);
    }
    frame = moving ? requestAnimationFrame(sway) : 0;
  }

  function wake() {
    if (!calm.matches && !frame) frame = requestAnimationFrame(sway);
  }

  function nearestPlant() {
    return plants.reduce((best, plant) => {
      const distance = Math.hypot(plant.x - pointer.x, plant.y - pointer.y);
      return distance < best.distance ? { plant, distance } : best;
    }, { plant: null, distance: 60 }).plant;
  }

  function track(event) {
    const bounds = svg.getBoundingClientRect();
    pointer = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
    const plant = nearestPlant();
    caption.textContent = plant ? describeDay(plant.index, today) : restingCaption;
    wake();
  }

  function release() {
    pointer = null;
    caption.textContent = restingCaption;
    wake();
  }

  svg.addEventListener("pointermove", track);
  svg.addEventListener("pointerdown", track);
  svg.addEventListener("pointerleave", release);

  let renderedWidth = figure.clientWidth;
  new ResizeObserver(() => {
    if (figure.clientWidth === renderedWidth) return;
    renderedWidth = figure.clientWidth;
    figure.classList.remove("field-new");
    render();
  }).observe(figure);

  return {
    setToday(day) {
      if (day === today && plants.length) return;
      figure.classList.toggle("field-new", plants.length === 0);
      today = day;
      render();
    },
  };
}

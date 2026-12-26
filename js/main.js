import { createField } from "./field.js";
import { seasonDay, timeLeft } from "./launch.js";

const countdown = document.querySelector("[data-countdown]");
const units = Object.fromEntries(
  [...countdown.querySelectorAll("[data-unit]")].map((node) => [node.dataset.unit, node]),
);
const figure = document.querySelector("[data-field]");
figure.hidden = false;
const field = createField(figure, document.querySelector("[data-field-caption]"));

function setUnit(name, value, singular) {
  const text = name === "days" ? String(value) : String(value).padStart(2, "0");
  const node = units[name];
  if (node.textContent === text) return;
  node.textContent = text;
  node.nextElementSibling.textContent = value === 1 ? singular : `${singular}s`;
}

function tick() {
  const now = Date.now();
  const left = timeLeft(now);
  field.setToday(seasonDay(now));

  if (left.launched) {
    countdown.textContent = "We are open.";
    countdown.classList.add("countdown-open");
    return;
  }

  setUnit("days", left.days, "day");
  setUnit("hours", left.hours, "hour");
  setUnit("minutes", left.minutes, "minute");
  setUnit("seconds", left.seconds, "second");
  setTimeout(tick, 1000 - (now % 1000));
}

countdown.hidden = false;
tick();

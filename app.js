"use strict";

const $ = selector => document.querySelector(selector);
const answer = $("#answer");
const form = $("form");
const options = $("#options");
const operations = [...form.elements.op];
const ranges = [...$("#range").options].map(option => Number(option.value));

function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

function load(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
}

function setTheme(dark) {
  document.documentElement.classList.toggle("dark", dark);
  $("#theme").setAttribute("aria-pressed", String(dark));
  $("#theme use").setAttribute("href", dark ? "#sun" : "#moon");
}

setTheme(load("dark") === true);
$("#theme").onclick = () => {
  const dark = !document.documentElement.classList.contains("dark");
  setTheme(dark);
  save("dark", dark);
};

const saved = load("arithmetic");
let range = ranges.includes(saved?.range) ? saved.range : 100;
let ops = operations.map(input => input.value).filter(op => saved?.ops?.includes?.(op));
if (!ops.length) ops = ["+", "−"];

let result, previous, score, streak, nextTimer, startTime;

function random(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function generate() {
  const op = ops[random(0, ops.length - 1)];
  if (op === "+" || op === "−") {
    const total = random(Math.ceil(range / 5), range);
    const part = random(1, total - 1);
    return op === "+" ? [total - part, op, part, total] : [total, op, part, total - part];
  }
  const a = random(2, Math.floor(Math.sqrt(range)));
  const b = random(2, Math.min(Math.floor(range / a), Math.ceil(Math.sqrt(range) * 1.5)));
  return op === "×" ? [a, op, b, a * b] : [a * b, op, a, b];
}

function nextTask() {
  nextTimer = null;
  $(".controls").className = "controls";
  $("#feedback").textContent = "";
  answer.value = "";
  answer.readOnly = false;
  let expression;
  do {
    const [a, op, b, value] = generate();
    result = value;
    expression = `${a} ${op} ${b}`;
  } while (expression === previous);
  previous = expression;
  const task = $("#task");
  task.classList.toggle("long", expression.length > 7);
  task.textContent = expression + " = ";
  const mark = document.createElement("span");
  mark.textContent = "?";
  task.append(mark);
}

function updateStats() {
  $("#score").textContent = score;
  $("#streak").textContent = streak;
  const seconds = startTime ? Math.floor((Date.now() - startTime) / 1000) : 0;
  $("#time").textContent = [Math.floor(seconds / 60), seconds % 60]
    .map(n => String(n).padStart(2, "0")).join(":");
}

function restart() {
  clearTimeout(nextTimer);
  score = streak = 0;
  startTime = null;
  const names = operations.filter(input => ops.includes(input.value))
    .map(input => input.parentElement.textContent.trim());
  const title = names.length > 2 ? ops.join("  ") : names.join(" & ");
  $("#summary").textContent = `${title} · Bis ${range.toLocaleString("de-DE")}`;
  updateStats();
  nextTask();
}

function check() {
  if (nextTimer) return;
  if (!answer.value) {
    $("#feedback").textContent = "Gib eine Zahl ein.";
    answer.focus();
    return;
  }
  const correct = Number(answer.value) === result;
  if (correct) {
    score++;
    streak++;
  } else {
    streak = 0;
  }
  updateStats();
  answer.readOnly = true;
  $(".controls").classList.add(correct ? "good" : "bad");
  $("#feedback").textContent = correct ? "Richtig!" : `Die Lösung ist ${result}.`;
  nextTimer = setTimeout(nextTask, correct ? 550 : 2000);
}

answer.oninput = () => {
  answer.value = answer.value.replace(/\D/g, "");
  if (answer.value) startTime ??= Date.now();
  $("#feedback").textContent = "";
};

function type(key) {
  if (nextTimer) return;
  answer.focus({ preventScroll: true });
  let start = answer.selectionStart;
  const end = answer.selectionEnd;
  if (key === "Backspace") {
    if (start === end) start = Math.max(0, start - 1);
    key = "";
  }
  if (answer.value.length - (end - start) + key.length > answer.maxLength) return;
  answer.setRangeText(key, start, end, "end");
  answer.oninput();
}

$(".keys").onclick = event => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.id === "submit") check();
  else type(button.id === "back" ? "Backspace" : button.textContent);
};

document.addEventListener("keydown", event => {
  if ($("dialog[open]") || event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.key === "Enter" && !event.target.closest("button")) {
    event.preventDefault();
    if (!event.repeat) check();
  } else if (/^\d$/.test(event.key) || event.key === "Backspace") {
    event.preventDefault();
    type(event.key);
  }
});

$("#tools").onclick = () => $("#directory").showModal();
for (const button of document.querySelectorAll(".close, .current")) {
  button.onclick = () => button.closest("dialog").close();
}
$("#settings").onclick = () => {
  for (const input of operations) input.checked = ops.includes(input.value);
  $("#range").value = range;
  operations[0].setCustomValidity("");
  options.showModal();
};
form.onchange = () => {
  operations[0].setCustomValidity(operations.some(input => input.checked)
    ? "" : "Wähle mindestens eine Rechenart.");
};
form.onsubmit = event => {
  event.preventDefault();
  ops = new FormData(form).getAll("op");
  range = Number($("#range").value);
  save("arithmetic", { ops, range });
  options.close();
  restart();
};

$("#restart").onclick = restart;
restart();
setInterval(updateStats, 1000);

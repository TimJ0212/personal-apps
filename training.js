"use strict";

const tools = [
  ["zahlen", "Zahlengedächtnis", "Immer längere Zahlenfolgen merken und wiedergeben.", "M3 9l2-2v10m5-9a3 3 0 1 1 5 3l-5 6h6M19 7h3l-3 5a2.5 2.5 0 1 1 0 5", memory],
  ["reaktion", "Reaktionstest", "Die Reaktionszeit in fünf Durchgängen messen.", "M9 2h6m-3 0v3m6 2 2-2M12 9v5l3-3M21 14a9 9 0 1 1-18 0 9 9 0 1 1 18 0", reaction],
  ["schaetzen", "Schätztraining", "Punktmengen, Strecken und Winkel einschätzen.", "M2 16 16 2l6 6L8 22Zm4-4 3 3m0-6 2 2m1-5 3 3", estimation],
  ["prozent", "Prozentrechnen", "Rabatte, Zinsen und Preisänderungen berechnen.", "M4 20 20 4M10 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0m10 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0", percentages],
  ["tippen", "Tipptrainer", "Tempo und Genauigkeit beim Abschreiben messen.", "M2 5h20v14H2zM5 9h.1M9 9h.1M13 9h.1M17 9h.1M7 12h.1M11 12h.1M15 12h.1M8 16h8", typing],
  ["kopfrechnen", "Kopfrechnen", "Die vier Grundrechenarten bis 1.000 trainieren.", "M3 6h7M6.5 2.5v7M14 6h7M4 14l6 6m0-6-6 6m10-5h7m-7 4h7", arithmetic]
];

const session = $("#session");
const metrics = $("#metrics");
let stop = () => {};

$("#catalog").innerHTML = tools.map(([id, title, description, path]) => `
  <a href="#${id}">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>
    <strong>${title}</strong>
    <span>${description}</span>
  </a>`).join("");

function openTool() {
  stop();
  stop = () => {};
  session.replaceChildren();
  options.close();
  const tool = tools.find(([id]) => location.hash === `#${id}`);
  $("#home").hidden = !!tool;
  $("#tools").hidden = !tool;
  $("#math").hidden = tool?.[4] !== arithmetic;
  $("#training").hidden = !tool || !$("#math").hidden;
  document.title = `${tool?.[1] ?? "Konzentration & Gedächtnis"} – TimTools`;
  if (!tool) return;
  const [, title, description, , start] = tool;
  $("#title").textContent = title;
  $("#subtitle").textContent = description;
  stop = start() ?? stop;
}

function arithmetic() {
  restart();
  const interval = setInterval(updateStats, 1000);
  return () => {
    clearInterval(interval);
    clearTimeout(nextTimer);
  };
}

function stats(values) {
  metrics.innerHTML = Object.entries(values)
    .map(([label, value]) => `<div>${label}<strong>${value}</strong></div>`).join("");
}

function action(label, run) {
  const button = document.createElement("button");
  button.className = "primary";
  button.textContent = label;
  button.onclick = run;
  session.append(button);
  button.focus({ preventScroll: true });
}

function ask(prompt, label, maxDigits, evaluate, next, nextLabel = "Nächste Aufgabe") {
  session.innerHTML = `
    <div class="prompt">${prompt}</div>
    <form>
      <label>${label}
        <input inputmode="numeric" pattern="[0-9]{1,${maxDigits}}" maxlength="${maxDigits}"
          required autocomplete="off" title="Bis zu ${maxDigits} Ziffern">
      </label>
      <button class="primary">Prüfen</button>
    </form>
    <p role="status"></p>`;
  const input = session.querySelector("input");
  input.focus({ preventScroll: true });
  input.form.onsubmit = event => {
    event.preventDefault();
    const feedback = evaluate(input.value);
    input.form.remove();
    session.querySelector("[role=status]").textContent = feedback;
    action(nextLabel, next);
  };
}

function memory() {
  let length = 4, best = 0, timer;
  function prepare() {
    stats({ Ziffern: length, "Beste Folge": best });
    session.innerHTML = `<p>Die Zahl erscheint für ${duration()} Sekunden. Anschließend die Ziffern in derselben Reihenfolge eingeben.</p>`;
    action("Zahl anzeigen", show);
  }
  function duration() {
    return Math.ceil(length * .75);
  }
  function show() {
    const digits = Array.from({ length }, () => random(0, 9)).join("");
    session.innerHTML = `<div class="digits" role="status">${digits}</div>`;
    timer = setTimeout(() => {
      ask("Welche Zahl wurde angezeigt?", "Zahlenfolge", length, value => {
        const correct = value === digits;
        if (correct) best = Math.max(best, length);
        length = correct ? length + 1 : Math.max(4, length - 1);
        stats({ "Nächste Länge": length, "Beste Folge": best });
        return correct ? `Richtig: ${digits}` : `Eingabe: ${value} · Lösung: ${digits}`;
      }, prepare, "Weiter");
    }, duration() * 1000);
  }
  prepare();
  return () => clearTimeout(timer);
}

function reaction() {
  const times = [];
  let timer, signal, phase = "ready";
  session.innerHTML = `<p>Bei „Jetzt“ sofort das Feld antippen oder die Leertaste drücken. Ein Frühstart wiederholt den Versuch.</p>
    <button id="pad" aria-live="polite">Test starten</button><p id="results"></p>`;
  const pad = $("#pad");
  function update() {
    const mean = times.reduce((a, b) => a + b, 0) / times.length;
    stats({ Versuche: `${times.length}/5`, Mittelwert: times.length ? `${Math.round(mean)} ms` : "–",
      Bestzeit: times.length ? `${Math.min(...times)} ms` : "–" });
    $("#results").textContent = times.length ? `${times.join(" · ")} ms` : "";
  }
  function press() {
    if (phase === "ready") {
      phase = "waiting";
      pad.textContent = "Warten …";
      timer = setTimeout(() => {
        phase = "go";
        pad.classList.add("go");
        pad.textContent = "Jetzt";
        signal = performance.now();
      }, random(1500, 4500));
      return;
    }
    if (phase === "waiting") {
      clearTimeout(timer);
      pad.textContent = "Zu früh · Erneut starten";
    } else {
      times.push(Math.round(performance.now() - signal));
      pad.classList.remove("go");
      update();
      pad.disabled = times.length === 5;
      pad.textContent = `${times.at(-1)} ms · ${pad.disabled ? "Test beendet" : "Weiter"}`;
    }
    phase = "ready";
  }
  pad.onpointerdown = event => {
    if (event.isPrimary && event.button === 0 && !pad.disabled) press();
  };
  pad.onclick = event => { if (!event.detail) press(); };
  pad.onkeydown = event => {
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      if (!event.repeat) press();
    }
  };
  pad.focus({ preventScroll: true });
  update();
  return () => clearTimeout(timer);
}

function estimation() {
  let count = 0, total = 0;
  function update() {
    stats({ Aufgaben: count, "Ø Abweichung": count ? `${Math.round(total / count)} %` : "–" });
  }
  function round() {
    const kind = count % 3;
    let target, drawing, question, unit;
    if (kind === 0) {
      question = "Wie viele Punkte sind zu sehen?";
      unit = "Punkte";
      target = random(15, 85);
      const cells = Array.from({ length: 128 }, (_, i) => i);
      drawing = Array.from({ length: target }, () => {
        const [cell] = cells.splice(random(0, cells.length - 1), 1);
        return `<circle cx="${cell % 16 * 20 + random(6,14)}" cy="${Math.floor(cell / 16) * 20 + random(6,14)}" r="4"/>`;
      }).join("");
    } else if (kind === 1) {
      question = "Wie viel Prozent der oberen Strecke misst die untere?";
      target = random(20, 95);
      unit = "%";
      drawing = `<path d="M10 52h300M10 108h${target * 3}" stroke="currentColor" stroke-width="6"/>`;
    } else {
      question = "Wie groß ist der Winkel?";
      target = random(15, 165);
      unit = "°";
      drawing = `<path d="M285 145H160l${125 * Math.cos(target * Math.PI / 180)} ${-125 * Math.sin(target * Math.PI / 180)}" fill="none" stroke="currentColor" stroke-width="3"/>`;
    }
    ask(`${question}<svg class="estimate" viewBox="0 0 320 160">${drawing}</svg>`, `Schätzung (${unit})`, 3, value => {
      const error = Math.abs(Number(value) - target) / target * 100;
      total += error;
      count++;
      update();
      return `Schätzung: ${value} · Lösung: ${target} ${unit} · Abweichung: ${Math.round(error)} %`;
    }, round);
  }
  update();
  round();
}

function percentages() {
  let count = 0, correct = 0;
  function update() {
    stats({ Aufgaben: count, Richtig: correct, Trefferquote: count ? `${Math.round(correct / count * 100)} %` : "–" });
  }
  function round() {
    const rate = random(1, 8) * 5;
    const price = random(2, 25) * 20;
    const amount = price * rate / 100;
    const capital = random(1, 50) * 100;
    const interest = random(1, 6);
    const [question, solution, unit] = [
      [`Ein Artikel kostet ${price} €. Wie hoch ist der Preis nach ${rate} % Rabatt?`, price - amount, "€"],
      [`Wie viel Zinsen bringen ${capital} € bei ${interest} % pro Jahr in einem Jahr?`, capital * interest / 100, "€"],
      [`Der Preis steigt von ${price} € auf ${price + amount} €. Um wie viel Prozent ist er gestiegen?`, rate, "%"]
    ][count % 3];
    ask(question, `Ergebnis (${unit})`, 4, value => {
      const match = Number(value) === solution;
      if (match) correct++;
      count++;
      update();
      return match ? `Richtig: ${solution} ${unit}` : `Eingabe: ${value} ${unit} · Lösung: ${solution} ${unit}`;
    }, round);
  }
  update();
  round();
}

const passages = [
  "Am frühen Morgen ist der Bahnhof noch ruhig. Auf Gleis drei wartet der erste Zug, während im Café gegenüber die Lichter angehen.",
  "Für die nächste Wanderung planen wir eine Route entlang des Flusses. Hinter der alten Brücke führt ein schmaler Weg durch den Wald.",
  "Eine kurze Pause hilft oft, die Gedanken zu ordnen. Danach fällt es leichter, sich wieder auf eine einzige Aufgabe zu konzentrieren.",
  "Im Lesesaal der Bibliothek stehen lange Tische am Fenster. Zwischen den Regalen sucht eine Frau nach einem Buch über Architektur."
];

function typing() {
  let index = random(0, passages.length - 1);
  function round() {
    const text = passages[index];
    index = (index + 1) % passages.length;
    let start, attempts = 0, errors = 0, previous = "";
    session.innerHTML = `<p id="sample"></p>
      <textarea aria-label="Text abschreiben" placeholder="Zum Starten tippen …" rows="5"
        maxlength="${text.length}" spellcheck="false" autocorrect="off" autocapitalize="off"></textarea>
      <p role="status">Fehler bitte korrigieren. Fünf Zeichen zählen als ein Wort.</p>`;
    const input = session.querySelector("textarea");
    const sample = $("#sample");
    const letters = [...text].map(char => {
      const span = document.createElement("span");
      span.textContent = char;
      sample.append(span);
      return span;
    });
    function render() {
      const value = input.value;
      letters.forEach((letter, i) => {
        letter.className = i >= value.length ? "" : value[i] === text[i] ? "matched" : "mismatch";
      });
      const elapsed = start === undefined ? 0 : performance.now() - start;
      const speed = elapsed >= 1000 ? Math.round(value.length * 12000 / elapsed) : 0;
      stats({ Zeichen: `${value.length}/${text.length}`, "Wörter/min": speed,
        Genauigkeit: attempts ? `${Math.round(100 * (attempts - errors) / attempts)} %` : "–" });
    }
    input.onpaste = input.ondrop = event => event.preventDefault();
    input.oninput = () => {
      const value = input.value;
      start ??= performance.now();
      // Only count newly entered characters, even when correcting a word in the middle.
      let left = 0, right = 0;
      while (left < value.length && previous[left] === value[left]) left++;
      while (right < Math.min(previous.length, value.length) - left &&
        previous.at(-1 - right) === value.at(-1 - right)) right++;
      for (let i = left; i < value.length - right; i++) {
        attempts++;
        if (value[i] !== text[i]) errors++;
      }
      previous = value;
      render();
      if (value === text) {
        input.readOnly = true;
        session.querySelector("[role=status]").textContent = `Text abgeschlossen · ${errors} Tippfehler`;
        action("Nächster Text", round);
      }
    };
    render();
    input.focus({ preventScroll: true });
  }
  round();
}

$("#reset-training").onclick = openTool;
window.addEventListener("hashchange", openTool);
openTool();

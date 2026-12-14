"use strict";
const CRITERIA = ["correct", "fluent", "natural"];
const LETTERS = "ABCDEFGHIJ";
const STORE = "albench-rating-v2";
const $ = (id) => document.getElementById(id);
const t = (key, vars = {}) => (T[key] || key).replace(/\{(\w+)\}/g, (_, k) => vars[k]);

let storageOk = true;
const state = loadState();

function loadState() {
  const fresh = { rater: "", lang: Object.keys(DATA.languages)[0], index: 0, scores: {}, notes: {}, doneShown: {} };
  try {
    return { ...fresh, ...JSON.parse(localStorage.getItem(STORE) || "{}") };
  } catch (err) {
    storageOk = false;
    return fresh;
  }
}

let savedTimer;
function save() {
  try {
    localStorage.setItem(STORE, JSON.stringify(state));
  } catch (err) {
    if (storageOk) $("storage").showModal();
    storageOk = false;
    return;
  }
  $("saved").classList.add("show");
  clearTimeout(savedTimer);
  savedTimer = setTimeout(() => $("saved").classList.remove("show"), 1400);
}

const items = () => DATA.items.filter((item) => item.lang === state.lang);
const current = () => items()[state.index];
const scoreOf = (aid) => state.scores[aid] || {};
const filled = (aid) => CRITERIA.filter((c) => scoreOf(aid)[c]).length;
const itemFilled = (item) => item.answers.reduce((n, a) => n + filled(a.aid), 0);
const itemTotal = (item) => item.answers.length * CRITERIA.length;

function applyStaticCopy() {
  document.querySelectorAll("[data-t]").forEach((el) => { el.textContent = t(el.dataset.t); });
  document.querySelectorAll("[data-t-aria]").forEach((el) => el.setAttribute("aria-label", t(el.dataset.tAria)));
  $("rater").placeholder = t("raterPlaceholder");
  document.title = t("pageTitle");
  for (const [code, name] of Object.entries(DATA.languages)) $("lang").append(new Option(name, code));
}

function renderProgress() {
  const answers = items().flatMap((item) => item.answers);
  const done = answers.filter((a) => filled(a.aid) === CRITERIA.length).length;
  $("count").textContent = t("scoredCount", { done, total: answers.length });
  $("fill").style.width = answers.length ? `${(done / answers.length) * 100}%` : "0";
  return done === answers.length && answers.length > 0;
}

function renderRail() {
  const list = $("rail");
  list.replaceChildren(...items().map((item, i) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.setAttribute("aria-current", String(i === state.index));
    const n = itemFilled(item);
    const status = n === itemTotal(item) ? "done" : n > 0 ? "partly" : "";
    btn.innerHTML = `<span class="num">${String(i + 1).padStart(2, "0")}</span><span></span><span class="dot ${status}"></span>`;
    btn.children[1].textContent = item.question;
    btn.addEventListener("click", () => go(i));
    li.append(btn);
    return li;
  }));
  list.querySelector('[aria-current="true"]')?.scrollIntoView({ block: "nearest" });
}

function renderQuestion(item) {
  const lang = DATA.languages[item.lang];
  $("qnum").textContent = t("questionOf", { n: state.index + 1, total: items().length });
  $("qlang").textContent = item.question === item.question_en ? t("askedIn", { lang }) : t("askedNative", { lang });
  $("qtext").textContent = item.question;
  $("qtext").lang = item.question === item.question_en ? "en" : item.lang;
}

function statusBadge(card, aid) {
  const n = filled(aid);
  const badge = card.querySelector(".status");
  badge.className = `badge status ${n === CRITERIA.length ? "done" : n ? "partly" : ""}`;
  badge.lastElementChild.textContent = n === CRITERIA.length ? t("statusScored") : n ? t("statusPartly", { n }) : t("statusOpen");
}

function criterionRow(answer, criterion, card) {
  const row = document.createElement("div");
  row.className = "criterion";
  row.innerHTML = `<div><strong></strong><small></small></div><div class="scale" role="radiogroup"></div><div class="scale-ends"><span></span><span></span></div>`;
  row.querySelector("strong").textContent = t(`criterion_${criterion}`);
  row.querySelector("small").textContent = t(`criterion_${criterion}_help`);
  const [low, high] = row.querySelectorAll(".scale-ends span");
  low.textContent = t("scaleLow");
  high.textContent = t("scaleHigh");
  const scale = row.querySelector(".scale");
  scale.setAttribute("aria-label", t(`criterion_${criterion}`));
  for (let value = 1; value <= 5; value += 1) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = value;
    b.setAttribute("role", "radio");
    b.setAttribute("aria-label", t("scoreLabel", { criterion: t(`criterion_${criterion}`), value }));
    b.setAttribute("aria-checked", String(scoreOf(answer.aid)[criterion] === value));
    b.addEventListener("click", () => setScore(answer.aid, criterion, value, scale, card));
    scale.append(b);
  }
  return row;
}

function renderAnswers(item) {
  const tpl = $("answer-tpl");
  $("answers").replaceChildren(...item.answers.map((answer, i) => {
    const card = tpl.content.firstElementChild.cloneNode(true);
    card.querySelector(".tile").textContent = LETTERS[i];
    card.querySelector("h2").textContent = t("answer", { letter: LETTERS[i] });
    const text = card.querySelector(".answer-text");
    text.textContent = answer.text;
    text.lang = item.lang;
    text.dir = "auto";
    card.querySelector(".criteria").append(...CRITERIA.map((c) => criterionRow(answer, c, card)));
    card.querySelector(".note span").textContent = t("noteLabel");
    const note = card.querySelector("textarea");
    note.placeholder = t("notePlaceholder");
    note.value = state.notes[answer.aid] || "";
    note.addEventListener("input", () => { state.notes[answer.aid] = note.value; save(); });
    statusBadge(card, answer.aid);
    return card;
  }));
}

function render() {
  const item = current();
  if (!item) return;
  $("lang").value = state.lang;
  renderQuestion(item);
  renderAnswers(item);
  renderRail();
  renderProgress();
  $("prev").disabled = state.index === 0;
  $("next").disabled = state.index >= items().length - 1;
}

function setScore(aid, criterion, value, scale, card) {
  state.scores[aid] = { ...scoreOf(aid), [criterion]: value };
  scale.querySelectorAll("button").forEach((b, i) => b.setAttribute("aria-checked", String(i + 1 === value)));
  statusBadge(card, aid);
  save();
  renderRail();
  if (renderProgress() && !state.doneShown[state.lang]) {
    state.doneShown[state.lang] = true;
    save();
    $("done-title").textContent = t("doneTitle", { lang: DATA.languages[state.lang] });
    $("done").showModal();
  }
}

function go(index) {
  state.index = Math.max(0, Math.min(index, items().length - 1));
  save();
  render();
  window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}

function nextOpen() {
  const list = items();
  for (let step = 1; step <= list.length; step += 1) {
    const i = (state.index + step) % list.length;
    if (itemFilled(list[i]) < itemTotal(list[i])) return go(i);
  }
}

function toast(message) {
  const el = $("toast");
  el.textContent = message;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 2600);
}

function exportScores() {
  if (!state.rater.trim()) {
    $("rater-error").textContent = t("raterNeeded");
    $("welcome").showModal();
    $("rater").focus();
    return;
  }
  const scores = DATA.items.flatMap((item) => item.answers
    .filter((a) => filled(a.aid) > 0)
    .map((a) => ({ aid: a.aid, qid: item.qid, lang: item.lang, ...scoreOf(a.aid), note: state.notes[a.aid] || "" })));
  const payload = { version: 2, data_version: DATA.version, rater: state.rater.trim(), exported_at: new Date().toISOString(), scores };
  const file = `ratings-${state.rater.trim().replace(/[^A-Za-z0-9_-]/g, "_")}.json`;
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 1)], { type: "application/json" }));
  link.download = file;
  link.click();
  URL.revokeObjectURL(link.href);
  $("done").close();
  toast(t("exported", { file }));
}

function wire() {
  $("lang").addEventListener("change", (e) => { state.lang = e.target.value; state.index = 0; save(); render(); });
  $("prev").addEventListener("click", () => go(state.index - 1));
  $("next").addEventListener("click", () => go(state.index + 1));
  $("next-open").addEventListener("click", nextOpen);
  $("export").addEventListener("click", exportScores);
  $("done-export").addEventListener("click", exportScores);
  $("rater").addEventListener("input", (e) => { state.rater = e.target.value; $("rater-error").textContent = ""; save(); });
  $("start").addEventListener("click", () => $("welcome").close());
  document.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => b.closest("dialog").close()));
  document.addEventListener("keydown", (e) => {
    if (e.target.closest("input, textarea, select") || document.querySelector("dialog[open]")) return;
    if (e.key === "ArrowLeft") go(state.index - 1);
    if (e.key === "ArrowRight") go(state.index + 1);
  });
}

applyStaticCopy();
wire();
$("rater").value = state.rater;
render();
if (!storageOk) $("storage").showModal();
else if (!state.rater) $("welcome").showModal();

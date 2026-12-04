"use strict";

// Personalize these values before publishing. The portfolio stays honest when a value is not configured.
const GITHUB_USERNAME = "";
const CONTACT_EMAIL = "";

const PROJECTS = [
  {
    title: "OCARF: Adaptive DDoS Detection",
    description: "A capstone research framework pairing a One-Class SVM with an Adaptive Random Forest to detect DDoS traffic and respond as network behavior shifts.",
    tech: ["Python", "scikit-learn", "OC-SVM", "Adaptive Random Forest"],
    category: "research", kind: "CAPSTONE RESEARCH", number: "01",
    link: "", linkLabel: "Research in progress", art: "ocar"
  },
  {
    title: "Reviewly",
    description: "An AI-powered study companion with flashcards, multiple-choice and speed modes, plus a 12-stage knowledge tree that rewards progress with XP.",
    tech: ["Next.js", "Tailwind CSS", "Framer Motion"],
    category: "product", kind: "LEARNING PRODUCT", number: "02",
    link: "", linkLabel: "Product in progress", art: "reviewly"
  }
];

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key === "text") node.textContent = value;
    else if (key === "class") node.className = value;
    else node.setAttribute(key, value);
  }
  children.forEach(child => node.appendChild(child));
  return node;
}

function projectArt(project) {
  const art = el("div", { class: `project-art art-${project.art}`, "aria-hidden": "true" });
  art.append(el("span", { class: "art-index", text: project.number }), el("span", { class: "art-type", text: project.kind }));
  if (project.art === "ocar") {
    art.append(el("i", { class: "orbit" }), el("i", { class: "orbit two" }), el("i", { class: "orbit three" }), el("i", { class: "orbit-core" }));
  } else {
    const window = el("div", { class: "review-window" });
    window.append(el("i", { class: "review-line" }), el("i", { class: "review-line short" }));
    const pills = el("span", { class: "review-pills" });
    pills.append(el("i"), el("i"), el("i")); window.append(pills); art.append(window);
  }
  return art;
}

function buildCard(project) {
  const tags = el("ul", { class: "tags", "aria-label": "Technologies" }, project.tech.map(tech => el("li", { text: tech })));
  const body = el("div", { class: "project-body" });
  const kicker = el("div", { class: "project-kicker" });
  kicker.append(el("span", { text: project.category.toUpperCase() }), el("span", { text: project.number }));
  body.append(kicker, el("h3", { text: project.title }), el("p", { text: project.description }), tags);
  if (project.link) body.append(el("a", { class: "project-link", href: project.link, target: "_blank", rel: "noopener noreferrer" }, [document.createTextNode(project.linkLabel || "View project ↗")]));
  else body.append(el("span", { class: "project-link project-status", text: project.linkLabel }));
  return el("article", { class: "project-card reveal", "data-category": project.category }, [projectArt(project), body]);
}

const projectList = $("#project-list");
PROJECTS.forEach(project => projectList.append(buildCard(project)));
$("#all-count").textContent = String(PROJECTS.length).padStart(2, "0");

/* Project filters */
$("#project-filters").addEventListener("click", event => {
  const button = event.target.closest("button[data-filter]");
  if (!button) return;
  const filter = button.dataset.filter;
  $$(".filter-btn").forEach(item => {
    const active = item === button;
    item.classList.toggle("active", active);
    item.setAttribute("aria-pressed", String(active));
  });
  let visible = 0;
  $$(".project-card", projectList).forEach(card => {
    const show = filter === "all" || card.dataset.category === filter;
    card.hidden = !show;
    if (show) visible++;
  });
  $("#visible-count").textContent = String(visible).padStart(2, "0");
});

/* Theme preference */
const root = document.documentElement;
const themeBtn = $("#theme-toggle");
function currentTheme() { return root.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"); }
function syncThemeBtn() {
  const dark = currentTheme() === "dark";
  themeBtn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
  themeBtn.title = dark ? "Switch to light mode" : "Switch to dark mode";
}
themeBtn.addEventListener("click", () => {
  const next = currentTheme() === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  try { localStorage.setItem("theme", next); } catch (_) { /* storage can be disabled */ }
  syncThemeBtn();
  requestAnimationFrame(drawChart);
});
syncThemeBtn();

/* Accessible mobile navigation */
const nav = $("#nav"), navToggle = $(".nav-toggle");
navToggle.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(open));
  navToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
});
nav.addEventListener("click", event => {
  if (event.target.closest("a")) {
    nav.classList.remove("open"); navToggle.setAttribute("aria-expanded", "false"); navToggle.setAttribute("aria-label", "Open navigation");
  }
});

/* Respect reduced motion and reveal content as it enters view. */
function observeReveals() {
  const items = $$(".reveal:not(.in)");
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) { items.forEach(item => item.classList.add("in")); return; }
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add("in"); observer.unobserve(entry.target); }
  }), { threshold: .12 });
  items.forEach(item => observer.observe(item));
}

/* Optional live GitHub projects */
async function loadRepos() {
  if (!GITHUB_USERNAME) return;
  $("#repos").hidden = false; $("#repos-link").hidden = false;
  const status = $("#repo-status");
  try {
    const response = await fetch(`https://api.github.com/users/${encodeURIComponent(GITHUB_USERNAME)}/repos?sort=updated&per_page=6`, { headers: { Accept: "application/vnd.github+json" } });
    if (!response.ok) throw new Error(`GitHub responded with ${response.status}`);
    const repos = (await response.json()).filter(repo => !repo.fork);
    if (!repos.length) { status.textContent = "No public repositories yet."; return; }
    status.hidden = true;
    repos.forEach(repo => $("#repo-list").append(buildCard({ title: repo.name, description: repo.description || "No description provided.", tech: [repo.language, `${repo.stargazers_count} stars`].filter(Boolean), category: "product", number: String($$("#repo-list .project-card").length + 1).padStart(2, "0"), kind: "GITHUB REPOSITORY", link: repo.html_url, linkLabel: "View on GitHub", art: "reviewly" })));
    observeReveals();
  } catch (_) { status.textContent = "Repositories couldn’t load right now. Please try again later."; }
}

/* Contact form validates locally, then prepares an email in the visitor's mail app. */
const form = $("#contact-form");
const rules = {
  name: value => value.trim().length >= 2 || "Please enter at least 2 characters.",
  email: value => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()) || "Enter a valid email address.",
  message: value => value.trim().length >= 10 || "Please write at least 10 characters."
};
form.addEventListener("input", event => {
  const field = event.target;
  if (!rules[field.name]) return;
  field.removeAttribute("aria-invalid");
  $(`.error[data-for="${field.name}"]`).textContent = "";
});
form.addEventListener("submit", event => {
  event.preventDefault();
  let valid = true;
  for (const [name, validate] of Object.entries(rules)) {
    const field = form.elements[name];
    const result = validate(field.value);
    const message = result === true ? "" : result;
    $(`.error[data-for="${name}"]`).textContent = message;
    field.setAttribute("aria-invalid", String(Boolean(message)));
    if (message) valid = false;
  }
  const alertBox = $("#form-alert");
  if (!valid) { alertBox.hidden = true; form.querySelector('[aria-invalid="true"]').focus(); return; }
  if (!CONTACT_EMAIL) {
    alertBox.textContent = "The contact address hasn’t been configured yet. Please check back soon.";
    alertBox.hidden = false;
    return;
  }
  const subject = encodeURIComponent(`Portfolio message from ${form.elements.name.value.trim()}`);
  const body = encodeURIComponent(`${form.elements.message.value.trim()}\n\nFrom: ${form.elements.name.value.trim()} (${form.elements.email.value.trim()})`);
  window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
  alertBox.textContent = "Your email app is opening with the message ready to send.";
  alertBox.hidden = false;
});

/* Animated traffic visualization with pause control. */
const canvas = $("#stream"), ctx = canvas.getContext("2d"), chartToggle = $("#chart-toggle");
let width = 0, height = 0, points = [], frame = 0, paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
function makePoint(index) { return { y: .37 + Math.sin((index + frame) / 8) * .09 + Math.random() * .06, anomaly: Math.random() < .045 }; }
function resizeChart() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = canvas.clientWidth; height = canvas.clientHeight;
  canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const needed = Math.ceil(width / 8) + 1;
  points = Array.from({ length: needed }, (_, i) => makePoint(i));
  drawChart();
}
function drawChart() {
  if (!ctx || !width || !height) return;
  const style = getComputedStyle(root), accent = style.getPropertyValue("--accent").trim(), flag = style.getPropertyValue("--flag").trim();
  const baseline = height * .68;
  ctx.clearRect(0, 0, width, height);
  ctx.setLineDash([3, 5]); ctx.strokeStyle = style.getPropertyValue("--line").trim(); ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(0, baseline); ctx.lineTo(width, baseline); ctx.stroke(); ctx.setLineDash([]);
  ctx.beginPath();
  points.forEach((point, i) => { const x = i * 8, y = point.anomaly ? height * (.13 + Math.random() * .035) : height * point.y; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
  ctx.strokeStyle = accent; ctx.lineWidth = 2; ctx.stroke();
  points.forEach((point, i) => { if (point.anomaly) { const x = i * 8, y = height * .13; ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fillStyle = flag; ctx.fill(); ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.strokeStyle = `${flag}66`; ctx.lineWidth = 1; ctx.stroke(); } });
}
function animateChart() {
  if (paused) return;
  if (frame++ % 5 === 0) { points.shift(); points.push(makePoint(frame)); drawChart(); }
  requestAnimationFrame(animateChart);
}
chartToggle.addEventListener("click", () => {
  paused = !paused;
  chartToggle.setAttribute("aria-pressed", String(paused));
  chartToggle.innerHTML = paused ? 'Resume animation <span aria-hidden="true">▶</span>' : 'Pause animation <span aria-hidden="true">Ⅱ</span>';
  if (!paused) requestAnimationFrame(animateChart);
});
new ResizeObserver(resizeChart).observe(canvas);
window.addEventListener("resize", resizeChart, { passive: true });
resizeChart();
if (!paused) requestAnimationFrame(animateChart);

$("#year").textContent = new Date().getFullYear();
observeReveals();
loadRepos();

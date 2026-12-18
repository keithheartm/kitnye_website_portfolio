/* All portfolio interactions are initialized once by the deferred script. */
"use strict";

document.documentElement.classList.add("js");

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const mobileViewport = window.matchMedia("(max-width: 970px)");
const scrollBehavior = () => prefersReducedMotion.matches ? "auto" : "smooth";

// Navigation
const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.getElementById("main-navigation");
const navLinks = Array.from(navigation.querySelectorAll('a[href^="#"]'));
const sections = navLinks.map(link => document.getElementById(link.hash.slice(1))).filter(Boolean);

function setMenu(open) {
  navigation.classList.toggle("is-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
}

function syncMenu() {
  menuToggle.hidden = !mobileViewport.matches;
  setMenu(false);
}

menuToggle.addEventListener("click", () => {
  setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
});
navLinks.forEach(link => link.addEventListener("click", () => setMenu(false)));
document.addEventListener("click", event => {
  if (!navigation.contains(event.target) && !menuToggle.contains(event.target)) {
    setMenu(false);
  }
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menuToggle.focus();
  }
});
mobileViewport.addEventListener("change", syncMenu);
syncMenu();

let scheduled = false;
function updateActiveNavigation() {
  scheduled = false;
  const offset = document.querySelector(".site-header").offsetHeight + 50;
  let active = sections[0];
  for (const section of sections) {
    if (section.getBoundingClientRect().top <= offset) active = section;
  }
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 8) {
    active = sections.at(-1);
  }
  navLinks.forEach(link => {
    if (link.hash === `#${active.id}`) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}
function scheduleNavigationUpdate() {
  if (!scheduled) {
    scheduled = true;
    requestAnimationFrame(updateActiveNavigation);
  }
}
window.addEventListener("scroll", scheduleNavigationUpdate, { passive: true });
window.addEventListener("resize", scheduleNavigationUpdate);
updateActiveNavigation();

// Skill categories. Without JavaScript the detail panels remain readable.
const overview = document.getElementById("skillsOverview");
const skillCards = Array.from(overview.querySelectorAll("[data-skill-view]"));
const skillPanels = Array.from(document.querySelectorAll(".skill-panel"));
let activeCard = null;

function returnToSkills() {
  skillPanels.forEach(panel => panel.hidden = true);
  skillCards.forEach(card => card.setAttribute("aria-expanded", "false"));
  overview.hidden = false;
  if (activeCard) {
    activeCard.focus({ preventScroll: true });
    overview.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
    activeCard = null;
  }
  scheduleNavigationUpdate();
}
function showSkill(card) {
  const panel = document.getElementById(card.getAttribute("aria-controls"));
  if (!panel) return;
  activeCard = card;
  skillCards.forEach(item => item.setAttribute("aria-expanded", String(item === card)));
  overview.hidden = true;
  skillPanels.forEach(item => item.hidden = item !== panel);
  panel.querySelector("h3").focus({ preventScroll: true });
  panel.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
  scheduleNavigationUpdate();
}
skillPanels.forEach(panel => {
  panel.hidden = true;
  const back = panel.querySelector(".skills-back-button");
  back.hidden = false;
  back.addEventListener("click", returnToSkills);
});
skillCards.forEach(card => card.addEventListener("click", () => showSkill(card)));
overview.hidden = false;

// Certificate links are usable even if the dialog API is unavailable.
const preview = document.getElementById("certificatePreview");
const previewImage = document.getElementById("certificatePreviewImage");
const previewTitle = document.getElementById("certificateModalTitle");
const original = document.getElementById("certificateOriginal");
const previewError = preview.querySelector(".preview-error");
let certificateTrigger = null;

if (typeof preview.showModal === "function") {
  document.querySelectorAll("[data-certificate-title]").forEach(link => {
    link.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      certificateTrigger = link;
      const title = link.dataset.certificateTitle;
      previewTitle.textContent = title;
      previewImage.alt = title;
      previewError.hidden = true;
      previewImage.hidden = false;
      original.href = link.href;
      previewImage.src = link.href;
      preview.showModal();
    });
  });
  previewImage.addEventListener("error", () => {
    if (!preview.open) return;
    previewImage.hidden = true;
    previewError.hidden = false;
  });
  preview.querySelector(".modal-close").addEventListener("click", () => preview.close());
  preview.addEventListener("click", event => {
    if (event.target === preview) {
      const rect = preview.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) preview.close();
    }
  });
  preview.addEventListener("close", () => {
    previewImage.removeAttribute("src");
    certificateTrigger?.focus({ preventScroll: true });
    certificateTrigger = null;
  });
}
document.getElementById("copyright-year").textContent = new Date().getFullYear();

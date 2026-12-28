const testimonials = [
  {
    text: "“Bryce is a talented editor and storyteller, and someone I would gladly work with again. I highly recommend him to anyone looking for someone who can combine creativity, professionalism, and a strong sense of story.”",
    name: "— Timothy Kavmark",
    company: "Live Your Truth LLC",
  },
  {
    text: "“Bryce did such a good job, we were so touched by the time and effort he put into immortalizing our big day.”",
    name: "— Tawni Dunn",
    company: "Family Friend",
  },
];

const $ = (selector) => document.querySelector(selector);
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const menu = $(".menu");
function toggleMenu(open) {
  menu.setAttribute("aria-expanded", open);
  $("#links").classList.toggle("open", open);
  if (open) $("#links a").focus();
}
menu.onclick = () => toggleMenu(menu.getAttribute("aria-expanded") !== "true");
document.addEventListener("click", (event) => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && $("#links").classList.contains("open")) {
    toggleMenu(false);
    menu.focus();
  }
});
$(".nav").addEventListener("focusout", (e) => {
  if (!$(".nav").contains(e.relatedTarget)) toggleMenu(false);
});
// Keep the selected projects together, including multi-category work.
const filters = document.querySelectorAll(".filter-btn");
const projects = [...document.querySelectorAll("[data-tags]")];
function updateGallery(key, count) {
  $(".result-count").textContent =
    count + (count === 1 ? " project" : " projects");
  $(".work-grid").classList.toggle("spotlight", key === "all");
  $(".reels-heading").hidden = key !== "all";
}
if ($(".gallery-title")) {
  updateGallery("all", projects.length);
  $(".play-label").onclick = () => $(".work-grid .poster").click();
}

for (const button of filters) {
  const key = button.dataset.filter;
  const matches = projects.filter(
    (card) => key === "all" || card.dataset.tags.split(" ").includes(key),
  );
  const count = document.createElement("small");
  count.textContent = matches.length;
  button.append(count);
  button.setAttribute("aria-pressed", key === "all");
  button.onclick = () => {
    for (const other of filters) {
      other.classList.toggle("active", other === button);
      other.setAttribute("aria-pressed", other === button);
    }
    if ($(".gallery-title")) updateGallery(key, matches.length);
    for (const card of projects) card.hidden = !matches.includes(card);
    for (const grid of document.querySelectorAll(".page-wrap .grid")) {
      grid.hidden = !grid.querySelector(".card:not([hidden])");
    }
    if (!reduced.matches)
      matches.forEach((card, i) =>
        card.animate(
          [
            { opacity: 0, transform: "translateY(10px)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 260, delay: Math.min(i, 6) * 28, fill: "backwards" },
        ),
      );
    const rail = button.parentElement;
    rail.scrollLeft =
      button.offsetLeft - (rail.clientWidth - button.offsetWidth) / 2;
    // A selection made halfway down the page should reveal the first match.
    const gallery = $(".gallery-title");
    if (
      gallery &&
      gallery.getBoundingClientRect().bottom < $(".nav").offsetHeight
    ) {
      gallery.scrollIntoView({ block: "start", behavior: "instant" });
    }
  };
}
const dialog = $("dialog");
const screenBox = $(".screen");
function showPlayer(frame, link, vertical) {
  dialog.classList.toggle("vertical", vertical);
  $("#player-title").textContent = frame.title;
  $(".source").href = link;
  $(".source").textContent = vertical
    ? "View on Instagram ↗"
    : "View on YouTube ↗";
  screenBox.replaceChildren(frame);
  dialog.showModal();
}
$(".close").onclick = () => dialog.close();
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close();
};
dialog.onclose = () => screenBox.replaceChildren();

for (const link of document.querySelectorAll(".poster")) {
  const img = link.querySelector("img");
  function checkImage() {
    if (img.naturalWidth <= 120 && img.src.endsWith("maxresdefault.jpg")) {
      img.src = img.src.replace("maxresdefault.jpg", "hqdefault.jpg");
      return;
    }
    img.hidden = img.naturalWidth <= 120;
  }
  img.addEventListener("error", checkImage);
  img.addEventListener("load", checkImage);
  if (img.complete) checkImage();
  link.onclick = (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const frame = document.createElement("iframe");
    frame.title = link.getAttribute("aria-label").slice(5);
    frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    frame.allowFullscreen = true;
    frame.src = link.dataset.video + "?autoplay=1&playsinline=1";
    showPlayer(frame, link.href, false);
  };
}
for (const button of document.querySelectorAll(".expand")) {
  const card = button.closest(".reel-card");
  const embed = card.querySelector("iframe");
  button.setAttribute("aria-label", "Expand " + embed.title);
  button.onclick = () => {
    // Stop any inline playback before starting the enlarged player.
    embed.src = embed.src;
    const frame = embed.cloneNode(false);
    frame.loading = "eager";
    frame.removeAttribute("scrolling");
    showPlayer(frame, card.querySelector("a").href, true);
  };
}
let current = 0;
const quote = $("#testimonial-card");
const rotation = document.createElement("button");
rotation.className = "rotation";
$(".testimonial-wrapper").after(rotation);
let timer;
function setRotation(playing) {
  clearInterval(timer);
  quote.setAttribute("aria-live", playing ? "off" : "polite");
  rotation.textContent = playing ? "Ⅱ" : "▶︎";
  rotation.setAttribute(
    "aria-label",
    playing ? "Pause testimonials" : "Play testimonials",
  );
  timer = playing
    ? setInterval(() => {
        if (!document.hidden && !dialog.open && !quote.matches(":hover"))
          changeQuote(1);
      }, 10000)
    : null;
}
rotation.onclick = () => setRotation(!timer);
setRotation(!reduced.matches);
reduced.addEventListener("change", () => setRotation(false));
for (const arrow of document.querySelectorAll(".testimonial-arrow")) {
  arrow.addEventListener("focus", () => setRotation(false));
}
function changeQuote(step) {
  current = (current + step + testimonials.length) % testimonials.length;
  const item = testimonials[current];
  $("#testimonial-text").textContent = item.text;
  $("#testimonial-name").textContent = item.name;
  $("#testimonial-company").textContent = item.company;
  if (!reduced.matches) quote.animate([{ opacity: 0 }, { opacity: 1 }], 350);
}
$("#next-testimonial").onclick = () => changeQuote(1);
$("#prev-testimonial").onclick = () => changeQuote(-1);
if (!reduced.matches && "IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries)
      if (entry.isIntersecting) {
        entry.target.animate(
          [
            { transform: "translateY(16px)", opacity: 0.2 },
            { transform: "none", opacity: 1 },
          ],
          { duration: 450, easing: "ease-out" },
        );
        observer.unobserve(entry.target);
      }
  });
  document
    .querySelectorAll("section,.about-panel,.metrics")
    .forEach((el) => observer.observe(el));
}

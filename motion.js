const hero = document.querySelector(".hero");
const button = document.querySelector(".motion");
const label = button.querySelector(".label");
const preference = matchMedia("(prefers-reduced-motion: reduce)");

function setPaused(paused) {
  hero.classList.toggle("paused", paused);
  label.textContent = paused ? "Включить анимацию" : "Пауза";
  button.setAttribute("aria-label", paused ? "Включить анимацию на лужайке" : "Приостановить анимацию на лужайке");
}

setPaused(preference.matches);
button.hidden = false;
button.addEventListener("click", () => {
  hero.classList.add("motion-enabled");
  setPaused(!hero.classList.contains("paused"));
});
preference.addEventListener("change", (event) => setPaused(event.matches));

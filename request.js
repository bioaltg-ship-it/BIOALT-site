const form = document.querySelector("#request-form");
const service = form.elements.namedItem("service");
const property = form.elements.namedItem("property");
const result = document.querySelector("#request-result");
const requestText = document.querySelector("#request-text");
const status = document.querySelector("#request-status");
const download = document.querySelector("#download-request");
const preset = new URLSearchParams(location.search).get("service");
let downloadUrl;

if ([...service.options].some((option) => option.value === preset)) {
  service.value = preset;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const area = data.get("area");
  const locationText = data.get("location").trim();
  const details = data.get("details").trim();
  const lines = [
    "Заявка для центра «Биоальтернатива»",
    "Вид обработки: " + service.selectedOptions[0].text,
    "Тип объекта: " + property.value
  ];
  if (area) lines.push("Площадь: " + area + " м²");
  if (locationText) lines.push("Район или адрес: " + locationText);
  if (details) lines.push("Описание задачи: " + details);
  requestText.value = lines.join("\n");
  if (downloadUrl) URL.revokeObjectURL(downloadUrl);
  downloadUrl = URL.createObjectURL(new Blob([requestText.value], { type: "text/plain;charset=utf-8" }));
  download.href = downloadUrl;
  result.hidden = false;
  status.textContent = "";
  document.querySelector("#request-title").focus();
});

document.querySelector("#copy-request").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(requestText.value);
    status.textContent = "Текст скопирован.";
  } catch {
    requestText.focus();
    requestText.select();
    status.textContent = "Текст выделен. Скопируйте его обычной командой устройства.";
  }
});

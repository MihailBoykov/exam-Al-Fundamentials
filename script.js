const translations = {
  "en": {
    "tagline": "YOUR NEXT CAMPAIGN, IN NUMBERS",
    "settings": "Campaign settings",
    "language": "Language",
    "currency": "Currency",
    "currencyNote": "Both amounts use this currency. No exchange conversion.",
    "start": "Campaign start",
    "end": "Campaign end",
    "revenue": "Total revenue",
    "order": "Average order value",
    "reset": "Reset example",
    "overview": "CAMPAIGN OVERVIEW",
    "plan": "Your growth plan",
    "chart": "Cumulative monthly targets",
    "prospects": "Prospects",
    "leads": "Leads",
    "customers": "Customers",
    "chartNote": "Equal progress per campaign month. Final row = total target. Point to or focus a row for details.",
    "shareNote": "Percentages show each group's share of all prospects.",
    "rates": "Conversion assumptions",
    "leadRate": "Lead response rate → customers",
    "prospectRate": "Prospect response rate → leads",
    "roundingNote": "Planning estimate, not a guarantee. People are rounded up at each calculation step.",
    "footer": "Programming Fundamentals with AI · Course project",
    "month": "Month",
    "months": "campaign months",
    "datesError": "Choose an end date later than the start date. Use a period of up to 60 months.",
    "revenueError": "Enter revenue between 0 and 1,000,000,000, with up to 2 decimal places.",
    "orderError": "Enter an average order value between 0.01 and 1,000,000,000, with up to 2 decimal places.",
    "ratesError": "Response rates must be between 1% and 100%.",
    "largeError": "These inputs produce numbers too large to calculate safely. Please reduce the revenue or increase the rates.",
    "pending": "The monthly chart will be added in the next project step."
  },
  "bg": {
    "tagline": "СЛЕДВАЩАТА ТИ КАМПАНИЯ В ЧИСЛА",
    "settings": "Настройки на кампанията",
    "language": "Език",
    "currency": "Валута",
    "currencyNote": "И двете суми са в тази валута. Не се извършва превалутиране.",
    "start": "Начало на кампанията",
    "end": "Край на кампанията",
    "revenue": "Целеви оборот",
    "order": "Средна стойност на поръчката",
    "reset": "Възстанови примера",
    "overview": "ПРЕГЛЕД НА КАМПАНИЯТА",
    "plan": "Твоят план за растеж",
    "chart": "Натрупани цели по месеци",
    "prospects": "Контакти",
    "leads": "Потенц. клиенти",
    "customers": "Клиенти",
    "chartNote": "Равномерен напредък по месеци на кампанията. Последният ред е общата цел. Посочи или фокусирай ред за подробности.",
    "shareNote": "Процентите показват дела на всяка група спрямо всички контакти.",
    "rates": "Очаквана конверсия",
    "leadRate": "Отговори от потенциални клиенти → клиенти",
    "prospectRate": "Отговори от контакти → потенциални клиенти",
    "roundingNote": "Планова оценка, а не гаранция. Броят хора се закръгля нагоре на всяка стъпка.",
    "footer": "Programming Fundamentals with AI · Курсов проект",
    "month": "Месец",
    "months": "месеца кампания",
    "datesError": "Избери крайна дата след началната. Периодът трябва да е до 60 месеца.",
    "revenueError": "Въведи оборот от 0 до 1 000 000 000, с най-много 2 знака след десетичния разделител.",
    "orderError": "Въведи средна поръчка от 0,01 до 1 000 000 000, с най-много 2 знака след десетичния разделител.",
    "ratesError": "Процентите на отговорите трябва да са между 1% и 100%.",
    "largeError": "Резултатът е прекалено голям за надеждно изчисление. Намали оборота или увеличи процентите.",
    "pending": "Месечната графика ще бъде добавена в следващия етап на проекта."
  }
};

// Get the input elements once; their values are read on every update.
const form = document.getElementById("calculator");
const fields = {};
for (const id of ["revenue", "orderValue", "startDate", "endDate", "leadRate", "prospectRate"]) {
  fields[id] = document.getElementById(id);
}
let currentLanguage = "en";

function t(key) {
  return translations[currentLanguage][key];
}

function formatNumber(value) {
  const locale = currentLanguage === "bg" ? "bg-BG" : "en-US";
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(value);
}

// Count full or partial campaign months, anchored on the starting day.
// Example: May 8 to November 4 occupies six campaign months.
function getCampaignMonths(startValue, endValue) {
  if (!startValue || !endValue) return 0;
  const start = new Date(startValue + "T00:00:00Z");
  const end = new Date(endValue + "T00:00:00Z");
  if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || end <= start) return 0;
  for (let month = 1; month <= 60; month++) {
    const lastDay = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + month + 1, 0)).getUTCDate();
    const boundary = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + month, Math.min(start.getUTCDate(), lastDay)));
    if (end <= boundary) return month;
  }
  return 0;
}

// Pure calculation: no HTML changes happen inside this function.
function calculateTargets(revenue, orderValue, leadRate, prospectRate) {
  // Whole cents avoid accidental extra people from decimal rounding (0.07 / 0.01).
  const revenueCents = Math.round(revenue * 100);
  const orderCents = Math.round(orderValue * 100);
  const customers = Math.ceil(revenueCents / orderCents);
  const leads = Math.ceil(customers * 100 / leadRate);
  const prospects = Math.ceil(leads * 100 / prospectRate);
  return { customers, leads, prospects };
}

function clearResults() {
  for (const name of ["prospects", "leads", "customers"]) {
    document.getElementById(name + "Result").textContent = "—";
    document.getElementById(name + "Share").textContent = "—";
    document.getElementById(name + "Bar").style.width = "0%";
  }
  document.getElementById("chartRows").replaceChildren();
  document.getElementById("chartAxis").replaceChildren();
  document.getElementById("chartDetail").textContent = "";
  document.getElementById("periodBadge").textContent = "—";
}

function showError(messageKey, fieldIds) {
  clearResults();
  const error = document.getElementById("error");
  error.textContent = t(messageKey);
  error.hidden = false;
  for (const id of fieldIds) fields[id].setAttribute("aria-invalid", "true");
}

function update() {
  const error = document.getElementById("error");
  error.hidden = true;
  error.textContent = "";
  for (const input of Object.values(fields)) input.removeAttribute("aria-invalid");

  const revenue = fields.revenue.valueAsNumber;
  const orderValue = fields.orderValue.valueAsNumber;
  const leadRate = fields.leadRate.valueAsNumber;
  const prospectRate = fields.prospectRate.valueAsNumber;
  document.getElementById("leadRateValue").textContent = formatNumber(leadRate) + "%";
  document.getElementById("prospectRateValue").textContent = formatNumber(prospectRate) + "%";

  if (!Number.isFinite(revenue) || !fields.revenue.validity.valid) {
    showError("revenueError", ["revenue"]); return;
  }
  if (!Number.isFinite(orderValue) || !fields.orderValue.validity.valid) {
    showError("orderError", ["orderValue"]); return;
  }
  if (!Number.isFinite(leadRate) || !Number.isFinite(prospectRate) || leadRate < 1 || leadRate > 100 || prospectRate < 1 || prospectRate > 100) {
    showError("ratesError", ["leadRate", "prospectRate"]); return;
  }
  const months = getCampaignMonths(fields.startDate.value, fields.endDate.value);
  if (months === 0) {
    showError("datesError", ["startDate", "endDate"]); return;
  }

  const result = calculateTargets(revenue, orderValue, leadRate, prospectRate);
  if (!Object.values(result).every(Number.isSafeInteger)) {
    showError("largeError", ["revenue", "orderValue"]); return;
  }
  for (const name of ["prospects", "leads", "customers"]) {
    const share = result.prospects === 0 ? 0 : result[name] * 100 / result.prospects;
    document.getElementById(name + "Result").textContent = formatNumber(result[name]);
    document.getElementById(name + "Share").textContent = formatNumber(share) + "%";
    document.getElementById(name + "Bar").style.width = share + "%";
  }
  document.getElementById("periodBadge").textContent = months + " " + t("months");
  renderChart(result, months);
}
// Each row is a cumulative goal, not that month's separate sales.
function renderChart(result, months) {
  const chart = document.getElementById("chartRows");
  const axis = document.getElementById("chartAxis");
  chart.replaceChildren();
  axis.replaceChildren();
  const detail = document.getElementById("chartDetail");
  detail.textContent = t("chartNote");
  const scale = Math.max(result.prospects, 1);
  for (let month = 1; month <= months; month++) {
    const progress = month / months;
    const values = {
      prospects: Math.ceil(result.prospects * progress),
      leads: Math.ceil(result.leads * progress),
      customers: Math.ceil(result.customers * progress)
    };
    const row = document.createElement("div");
    row.className = "chart-row";
    row.tabIndex = 0;
    row.title = t("month") + " " + month + ": " + t("prospects") + " " + formatNumber(values.prospects) + ", " + t("leads") + " " + formatNumber(values.leads) + ", " + t("customers") + " " + formatNumber(values.customers);
    row.setAttribute("aria-label", row.title);
    row.addEventListener("mouseenter", () => { detail.textContent = row.title; });
    row.addEventListener("focus", () => { detail.textContent = row.title; });
    const label = document.createElement("span");
    label.className = "month-label";
    label.textContent = month;
    const track = document.createElement("div");
    track.className = "bar-track";
    track.setAttribute("aria-hidden", "true");
    for (const name of ["prospects", "leads", "customers"]) {
      const bar = document.createElement("span");
      bar.className = "chart-bar " + name;
      bar.style.width = values[name] / scale * 100 + "%";
      track.appendChild(bar);
    }
    row.append(label, track);
    chart.appendChild(row);
  }
  for (let tick = 0; tick <= 4; tick++) {
    const label = document.createElement("span");
    label.textContent = formatNumber(result.prospects * tick / 4);
    axis.appendChild(label);
  }
}
function applyLanguage() {
  currentLanguage = document.getElementById("language").value;
  document.documentElement.lang = currentLanguage;
  document.title = "LeadPredictor — " + t("plan");
  for (const element of document.querySelectorAll("[data-i18n]")) {
    element.textContent = t(element.dataset.i18n);
  }
}

function applyCurrency() {
  const currency = document.getElementById("currency").value;
  for (const label of document.querySelectorAll(".currency-code")) {
    label.textContent = currency;
  }
}
form.addEventListener("input", () => {
  applyLanguage();
  applyCurrency();
  update();
});
form.addEventListener("submit", event => event.preventDefault());
form.addEventListener("reset", () => {
  setTimeout(() => {
    applyLanguage();
    applyCurrency();
    update();
  }, 0);
});
applyLanguage();
applyCurrency();
update();

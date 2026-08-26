export function initials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

export function money(n) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n || 0);
}

export function pct(n) {
  return `${Math.round(n)}%`;
}

export function bandTone(band = "") {
  const v = band.toLowerCase();
  if (v.includes("low") || v.includes("approve") || v.includes("pass") || v.includes("good")) return "good";
  if (v.includes("high") || v.includes("decline") || v.includes("fail")) return "bad";
  return "warn";
}

export function recTone(rec = "") {
  const v = rec.toLowerCase();
  if (v.includes("approve")) return "good";
  if (v.includes("decline")) return "bad";
  return "warn";
}

export function pageTitle(path) {
  if (path.startsWith("/analyzer")) return "Application analysis";
  if (path.startsWith("/monitoring")) return "Customer monitoring";
  if (path.startsWith("/fairness")) return "Fairness audit";
  if (path.startsWith("/fraud")) return "Fraud center";
  if (path.startsWith("/audit")) return "Audit timeline";
  if (path.startsWith("/settings")) return "Settings";
  return "Command center";
}

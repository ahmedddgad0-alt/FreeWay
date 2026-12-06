import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getFirestore, collection, getDocs, query, where, orderBy, limit, doc, getDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const $ = (id) => document.getElementById(id);
const fallbackApk = "assets/FREEWAY.apk";

function formatSize(bytes) {
  if (typeof bytes !== "number" || !Number.isFinite(bytes) || bytes <= 0) return "غير محدد";
  const units = ["بايت", "KB", "MB", "GB"];
  let value = bytes, unit = 0;
  while (value >= 1024 && unit < units.length - 1) { value /= 1024; unit++; }
  return `${value.toFixed(unit >= 2 ? 1 : 0)} ${units[unit]}`;
}
function formatDate(value) {
  const date = value?.toDate ? value.toDate() : value instanceof Date ? value : null;
  return date ? new Intl.DateTimeFormat("ar-EG", { year: "numeric", month: "long", day: "numeric" }).format(date) : "غير محدد";
}
function safeHttpsUrl(value) {
  try { const url = new URL(value); return url.protocol === "https:" ? url.href : null; }
  catch { return null; }
}
function renderChangelog(items) {
  const list = $("release-changelog");
  list.replaceChildren();
  const entries = Array.isArray(items) ? items.filter(x => typeof x === "string" && x.trim()).slice(0, 12) : [];
  if (!entries.length) entries.push("لا توجد تفاصيل تحديث منشورة لهذا الإصدار بعد.");
  entries.forEach(text => { const li = document.createElement("li"); li.textContent = text; list.append(li); });
}
function renderRelease(data) {
  $("release-version").textContent = data.version || "الإصدار المتاح";
  $("release-date").textContent = formatDate(data.releaseDate);
  $("release-size").textContent = formatSize(data.fileSize);
  renderChangelog(data.changelog);
  const link = safeHttpsUrl(data.apkUrl) || fallbackApk;
  $("release-download").href = link;
  if (link === fallbackApk) $("release-download").setAttribute("download", "");
  else $("release-download").removeAttribute("download");
  $("release-note").textContent = data.minAndroid ? `الحد الأدنى المعلن: Android ${data.minAndroid}.` : "تأكد من توافق جهازك مع متطلبات التطبيق قبل التثبيت.";
}
function renderHistory(items) {
  const root = $("release-history-list");
  root.replaceChildren();
  if (!items.length) {
    const empty = document.createElement("div"); empty.className = "history-loading"; empty.textContent = "لا توجد إصدارات سابقة منشورة حاليًا."; root.append(empty); return;
  }
  items.forEach(item => {
    const card = document.createElement("article"); card.className = "history-item";
    const title = document.createElement("h3"); title.textContent = item.version || "إصدار FREEWAY";
    const date = document.createElement("time"); date.textContent = formatDate(item.releaseDate);
    const description = document.createElement("p"); description.textContent = Array.isArray(item.changelog) ? item.changelog.filter(x => typeof x === "string").slice(0, 2).join(" • ") : "تحديث FREEWAY";
    card.append(title, date, description);
    const link = safeHttpsUrl(item.apkUrl);
    if (link) { const a = document.createElement("a"); a.href = link; a.textContent = "تحميل هذا الإصدار"; a.rel = "noopener"; card.append(a); }
    root.append(card);
  });
}
async function loadReleases() {
  try {
    const latestSnap = await getDoc(doc(db, "appReleases", "latest"));
    if (latestSnap.exists() && latestSnap.data().published === true) {
      renderRelease(latestSnap.data());
    } else {
      $("release-version").textContent = "الإصدار المتاح على الموقع";
      $("release-date").textContent = "راجع سجل التحديثات";
      $("release-size").textContent = "غير محدد";
      $("release-note").textContent = "لم تُنشر بيانات إصدار حديثة بعد؛ يمكنك تنزيل ملف APK المتاح حاليًا.";
    }
    const q = query(collection(db, "appReleases"), where("published", "==", true), orderBy("releaseDate", "desc"), limit(10));
    const snap = await getDocs(q);
    const rows = snap.docs.filter(d => d.id !== "latest").map(d => d.data());
    renderHistory(rows);
  } catch (error) {
    console.error("FREEWAY release data error:", error);
    $("release-error").hidden = false;
    $("release-version").textContent = "الإصدار المتاح على الموقع";
    $("release-date").textContent = "غير متاح";
    $("release-size").textContent = "غير محدد";
    renderHistory([]);
  }
}
loadReleases();

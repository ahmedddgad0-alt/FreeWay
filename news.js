import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getFirestore, collection, getDocs, query, orderBy, limit } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const feed = document.querySelector("#news-feed");

function makeCard(item) {
  const data = item.data();
  const card = document.createElement("article");
  card.className = "portal-card";
  const date = document.createElement("span");
  date.className = "news-date";
  date.textContent = data.publishedAt?.toDate ? data.publishedAt.toDate().toLocaleDateString("ar-EG", { year: "numeric", month: "long", day: "numeric" }) : "إعلان FREEWAY";
  const title = document.createElement("h3");
  title.textContent = typeof data.title === "string" ? data.title : "تحديث من FREEWAY";
  const body = document.createElement("p");
  body.textContent = typeof data.body === "string" ? data.body : "تابع الموقع لمعرفة التفاصيل.";
  card.append(date, title, body);
  return card;
}

try {
  const snapshot = await getDocs(query(collection(db, "news"), orderBy("publishedAt", "desc"), limit(20)));
  feed.replaceChildren();
  if (snapshot.empty) {
    const empty = document.createElement("div");
    empty.className = "news-empty";
    empty.textContent = "لا توجد إعلانات منشورة حاليًا. سنعرض الأخبار هنا فور اعتمادها.";
    feed.append(empty);
  } else snapshot.forEach((item) => feed.append(makeCard(item)));
} catch (error) {
  console.error("FREEWAY news loading error:", error);
  feed.innerHTML = '<div class="news-empty">تعذر تحميل الأخبار حاليًا. يمكنك متابعة إعلانات FREEWAY لاحقًا.</div>';
}

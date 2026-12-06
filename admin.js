import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, collection, getDocs, query, orderBy, deleteDoc, doc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const ADMIN_EMAIL = "gjkgfdryhhh@gmail.com";
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const loginPanel = document.querySelector("#login-panel");
const messagesPanel = document.querySelector("#messages-panel");
const status = document.querySelector("#admin-status");
const list = document.querySelector("#messages-list");

function showStatus(message, state = "error") {
  status.textContent = message;
  status.dataset.state = state;
}

document.querySelector("#login-button").addEventListener("click", async () => {
  const email = document.querySelector("#admin-email").value.trim().toLowerCase();
  const password = document.querySelector("#admin-password").value;
  if (email !== ADMIN_EMAIL) return showStatus("هذا البريد غير مسموح له بالدخول.");
  try {
    await signInWithEmailAndPassword(auth, email, password);
    showStatus("");
  } catch (error) {
    showStatus("تعذر تسجيل الدخول. تحقق من البريد وكلمة المرور وتفعيل Email/Password.");
  }
});

document.querySelector("#logout-button").addEventListener("click", () => signOut(auth));

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    loginPanel.hidden = false;
    messagesPanel.hidden = true;
    return;
  }
  if ((user.email || "").toLowerCase() !== ADMIN_EMAIL) {
    await signOut(auth);
    showStatus("هذا الحساب غير مصرح له بالدخول.");
    return;
  }
  loginPanel.hidden = true;
  messagesPanel.hidden = false;
  document.querySelector("#signed-in-as").textContent = `تم تسجيل الدخول: ${user.email}`;
  await loadMessages();
});

async function loadMessages() {
  list.replaceChildren();
  try {
    const result = await getDocs(query(collection(db, "contactMessages"), orderBy("createdAt", "desc")));
    if (result.empty) {
      list.innerHTML = '<div class="empty-state">لا توجد رسائل حتى الآن.</div>';
      return;
    }
    result.forEach((item) => {
      const data = item.data();
      const card = document.createElement("article");
      card.className = "message-card";
      const heading = document.createElement("div");
      heading.className = "message-card-head";
      const title = document.createElement("h3");
      title.textContent = data.subject?.trim() || "رسالة جديدة";
      const date = document.createElement("time");
      date.textContent = data.createdAt?.toDate ? data.createdAt.toDate().toLocaleString("ar-EG") : "وقت الإرسال غير متاح";
      heading.append(title, date);
      const meta = document.createElement("div"); meta.className = "message-meta";
      const name = document.createElement("p"); name.innerHTML = "<strong>المرسل</strong>"; const nameValue = document.createElement("span"); nameValue.textContent = data.name || "غير محدد"; name.append(nameValue);
      const email = document.createElement("p"); email.innerHTML = "<strong>البريد الإلكتروني</strong>"; const emailValue = document.createElement("span"); emailValue.textContent = data.email || "غير محدد"; email.append(emailValue);
      const subject = document.createElement("p"); subject.innerHTML = "<strong>الموضوع</strong>"; const subjectValue = document.createElement("span"); subjectValue.textContent = data.subject?.trim() || "لم يحدد المرسل موضوعًا"; subject.append(subjectValue);
      meta.append(name, email, subject);
      const messageLabel = document.createElement("h4"); messageLabel.className = "message-section-label"; messageLabel.textContent = "محتوى الرسالة";
      const message = document.createElement("p"); message.className = "message-body"; message.textContent = data.message || "لا يوجد محتوى";
      const actions = document.createElement("div"); actions.className = "message-actions";
      const reply = document.createElement("a"); reply.className = "btn ghost"; reply.textContent = "الرد عبر البريد"; reply.href = `mailto:${encodeURIComponent(data.email || "")}?subject=${encodeURIComponent("Re: " + (data.subject || ""))}`;
      const remove = document.createElement("button"); remove.className = "btn danger"; remove.textContent = "حذف الرسالة";
      remove.addEventListener("click", async () => {
        if (!confirm("هل تريد حذف هذه الرسالة نهائيًا؟")) return;
        remove.disabled = true;
        try { await deleteDoc(doc(db, "contactMessages", item.id)); await loadMessages(); }
        catch (error) { remove.disabled = false; alert("تعذر حذف الرسالة. تحقق من قواعد Firestore."); }
      });
      actions.append(reply, remove);
      card.append(heading, meta, messageLabel, message, actions);
      list.append(card);
    });
  } catch (error) {
    console.error(error);
    list.innerHTML = '<div class="empty-state">تعذر تحميل الرسائل. تأكد من نشر قواعد Firestore الصحيحة.</div>';
  }
}

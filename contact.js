import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getFirestore, collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const form = document.querySelector("#contact-form");
const status = document.querySelector("#form-status");
const submit = document.querySelector("#send-message");

form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  const values = new FormData(form);
  const payload = {
    name: String(values.get("name") || "").trim(),
    email: String(values.get("email") || "").trim(),
    subject: String(values.get("subject") || "").trim(),
    message: String(values.get("message") || "").trim()
  };

  if (!payload.name || !payload.email || !payload.message) {
    status.textContent = "من فضلك أكمل الاسم والبريد الإلكتروني والرسالة.";
    status.dataset.state = "error";
    return;
  }

  submit.disabled = true;
  submit.textContent = "جارٍ إرسال الرسالة...";
  status.textContent = "";

  try {
    await addDoc(collection(db, "contactMessages"), {
      ...payload,
      createdAt: serverTimestamp(),
      status: "new"
    });
    form.reset();
    status.textContent = "تم إرسال رسالتك بنجاح. شكرًا لتواصلك مع FREEWAY.";
    status.dataset.state = "success";
  } catch (error) {
    console.error("FREEWAY contact form error:", error);
    status.textContent = "تعذر إرسال الرسالة حاليًا. تأكد من إعداد Firestore وقواعد الأمان ثم حاول مرة أخرى.";
    status.dataset.state = "error";
  } finally {
    submit.disabled = false;
    submit.textContent = "إرسال الرسالة";
  }
});

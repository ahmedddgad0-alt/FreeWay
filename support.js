import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getFirestore, collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const form = document.querySelector("#support-form");
const status = document.querySelector("#support-status");
const button = document.querySelector("#support-submit");

form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  const name = String(data.get("name") || "").trim();
  const email = String(data.get("email") || "").trim();
  const category = String(data.get("category") || "").trim();
  const details = String(data.get("details") || "").trim();
  if (name.length < 2 || details.length < 10) return;
  button.disabled = true;
  button.textContent = "جارٍ إرسال الطلب...";
  status.textContent = "";
  try {
    await addDoc(collection(db, "contactMessages"), {
      name, email,
      subject: `طلب دعم - ${category}`,
      message: `نوع المشكلة: ${category}\n\nالتفاصيل:\n${details}`,
      createdAt: serverTimestamp(),
      status: "new"
    });
    form.reset();
    status.textContent = "تم استلام طلب الدعم بنجاح. شكرًا لمساعدتنا على تحسين FREEWAY.";
  } catch (error) {
    console.error("FREEWAY support request error:", error);
    status.textContent = "تعذر إرسال الطلب الآن. حاول مرة أخرى لاحقًا.";
    status.style.color = "#ff9b9b";
  } finally {
    button.disabled = false;
    button.textContent = "إرسال طلب الدعم";
  }
});

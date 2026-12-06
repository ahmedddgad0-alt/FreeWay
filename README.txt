FREEWAY COMPANY WEBSITE + FIREBASE CONTACT INBOX
================================================

Website pages:
- index.html, about.html, features.html, how-it-works.html, faq.html, contact.html
- admin.html: private admin sign-in and inbox
- assets/: logo, glass background, Android APK

Firebase project:
- Project ID: free-way-739dd
- Contact collection: contactMessages
- Admin email: gjkgfdryhhh@gmail.com
- Firebase Web config is in firebase-config.js. Firebase web config is public client configuration, not a service-account key.

SETUP BEFORE PUBLISHING
1. In Firebase Console > Authentication > Sign-in method, enable Email/Password.
2. In Authentication > Users, create the admin user: gjkgfdryhhh@gmail.com. Keep the password private.
3. In Firestore Database > Rules, replace the rules with the complete contents of firestore.rules, then click Publish.
4. Ensure Firestore Database has been created in the same Firebase project (free-way-739dd).
5. Publish the website folder to GitHub Pages. Keep all files and relative paths together.
6. Open contact.html on the published HTTPS website and submit a test message.
7. Open admin.html and sign in using the admin account to view and delete messages.

SECURITY NOTES
- Public visitors can create a message only; they cannot list/read/update/delete messages.
- Only the configured admin email can read and delete messages.
- Do not put passwords or service-account private keys in website files.
- Firestore rules are the actual security boundary; hiding admin.html alone is not security.
- Firebase Authentication authorized domains may need the GitHub Pages hostname added under Authentication > Settings > Authorized domains.

DOMAIN / SEO
- Update robots.txt and sitemap.xml with the final GitHub Pages site URL before publishing.
- Search indexing and ranking are not guaranteed.

The website uses Firebase JS SDK 10.14.1 from Google's CDN. The contact form and admin page require HTTPS (GitHub Pages provides HTTPS).


الميزات الديناميكية الجديدة
--------------------------
1) نموذج طلب الدعم في support.html يرسل الطلبات إلى contactMessages لتظهر في لوحة الإدارة الحالية.
2) صفحة news.html تقرأ أحدث 20 خبرًا من مجموعة news في Firestore.
3) لنشر خبر: افتح Firestore > Data > Start collection باسم news، ثم أضف مستندًا يحتوي title (string)، body (string)، publishedAt (timestamp).
4) قواعد Firestore تسمح للجميع بقراءة الأخبار، ولحساب المدير الموثق فقط بإضافة الأخبار أو تعديلها أو حذفها.
5) بعد استبدال قواعد Firestore، تأكد من توثيق بريد المدير gjkgfdryhhh@gmail.com من Firebase Authentication.


مركز التحميل الديناميكي
-----------------------
صفحة download.html تقرأ بيانات الإصدار من Firestore. أنشئ مجموعة appReleases وأنشئ مستندًا باسم latest بالحقول التالية:
- version: string (مثال 1.2.0)
- versionCode: number (اختياري)
- fileSize: number بالبايت (مثال 12582912)
- apkUrl: string يبدأ بـ https:// (رابط ملف APK مباشر)
- releaseDate: timestamp
- changelog: array من النصوص (حتى 12 عنصرًا)
- minAndroid: string (اختياري، مثال 8.0)
- published: boolean واجعله true عند النشر

لإظهار الإصدارات السابقة، أضف مستندات أخرى في appReleases بمعرفات مختلفة عن latest وبنفس الحقول. الصفحة تعرض أحدث 10 مستندات منشورة حسب releaseDate.

مهم: مستند latest هو مصدر بيانات بطاقة الإصدار الحالية. استخدم رابط HTTPS مباشرًا لملف APK؛ لا تضع رابط صفحة ويب وسيطة. عند تحديث ملف APK المستضاف داخل assets، حدّث أيضًا رابط apkUrl وحجم الملف ورقم الإصدار وتاريخ الإصدار وسجل التغييرات.

بعد تعديل firestore.rules يجب نشر القواعد الجديدة من Firebase Console > Firestore Database > Rules.

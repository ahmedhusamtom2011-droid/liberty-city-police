# Liberty City Police

موقع مستقل لإدارة Liberty City Police، يعمل بخادم Express وقاعدة MySQL وتسجيل دخول Discord مع التحقق من رتبة `LSPD`.

## تشغيل محلي

```bash
npm ci
npm run build
npm start
```

يحتاج التشغيل إلى متغيرات البيئة الموجودة في `.env.example`. لا تضع القيم الحقيقية داخل GitHub.

## النشر على Render

1. أنشئ Web Service من هذا المستودع باستخدام Dockerfile أو استورد `render.yaml` كـ Blueprint.
2. أضف قيم `DATABASE_URL` و`DISCORD_CLIENT_ID` و`DISCORD_CLIENT_SECRET` و`DISCORD_BOT_TOKEN` داخل Environment في Render.
3. بعد ظهور رابط Render النهائي، اضبط `DISCORD_REDIRECT_URI` على:
   `https://YOUR-RENDER-SERVICE.onrender.com/api/discord/callback`
4. أضف Redirect URI نفسه داخل Discord Developer Portal.
5. تأكد أن Bot موجود في سيرفر Liberty City CFW وقادر على قراءة الأدوار، وأن رتبة `LSPD` موجودة بالاسم نفسه.
6. اجعل `DISCORD_ADMIN_USER_IDS` يحتوي على Discord User IDs الخاصة بـ REX وBETA، مفصولة بفواصل.

يحتاج Render إلى MySQL خارجية لأن المشروع يستخدم `mysql2`. يمكن استخدام أي خدمة MySQL متوافقة وإدخال رابط الاتصال في `DATABASE_URL`.

## الصحة

مسار الجاهزية هو `/api/health`، والمنفذ الافتراضي هو `3000` أو قيمة `PORT` التي توفرها المنصة.

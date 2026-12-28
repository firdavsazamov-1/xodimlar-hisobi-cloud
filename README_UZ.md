# Xodimlar Hisob-kitobi — Cloud V14

Bu versiya eski LAN dasturining xodimlar, oylik, avans, xarajat, jarima, qo'shimcha haq, tarix, Excel, A4/PDF va JSON zaxira funksiyalarini saqlaydi. Saqlash qismi Netlify Functions + Neon PostgreSQL'ga o'tkazilgan.

## Nima o'zgardi

- Bitta `https://...netlify.app` manzil: telefon va kompyuter turli Wi-Fi yoki mobil internetda ishlay oladi.
- Qurilmalar bitta markaziy PostgreSQL bazasidan foydalanadi; o'zgarishlar taxminan 4 soniyada boshqa qurilmaga keladi.
- Administrator paroli bilan himoyalangan kirish; cookie `HttpOnly`, `SameSite=Strict`.
- Xodimlarning shaxsiy ma’lumoti qurilma diskida doimiy saqlanmaydi; yagona asosiy nusxa bulut bazada turadi.
- 8 ta noto'g'ri login urinishidan keyin 15 daqiqalik blok.
- Bir nechta qurilma bir vaqtda o'zgartirish kiritganda `revision` orqali to'qnashuvni aniqlash.
- Xodim bo'yicha Telegram hisobot va tanlangan oy uchun umumiy hisobot yuborish.
- PWA: iPhone Home Screen va Android/Windows ilova sifatida o'rnatish.
- Asosiy xodim/oylik amallari, tarix, Excel hisobot, A4/PDF va JSON zaxira mavjud.

## Arxitektura

- Frontend: `public/` (HTML/CSS/JS, Netlify static hosting)
- Backend: `netlify/functions/` (serverless API)
- Database: Neon PostgreSQL (`payroll_state` jadvalida amaldagi DB hujjati JSONB ko'rinishida)
- Telegram: Bot API server tomonidan chaqiriladi; bot token frontendda bo'lmaydi.

## Deploy qilishdan oldin

Kerak bo'ladi:
1. GitHub akkaunti — loyihani repozitoriyga joylash uchun.
2. Netlify akkaunti — HTTPS sayt va serverless funksiyalarni joylash uchun.
3. Neon akkaunti — PostgreSQL bazasi uchun.

**Drag-and-drop bilan faqat `public/` yuklamang.** Backend Functions ham deploy qilinishi uchun butun repozitoriyani GitHub orqali Netlify'ga ulang.

## Qadam 1 — Neon PostgreSQL bazasini yaratish

1. https://neon.com/ saytiga kiring va akkaunt yarating.
2. `New project` orqali `xodimlar-hisobi` nomli loyiha yarating. Siz allaqachon `AWS US East 2 (Ohio)` regionida loyiha yaratgansiz; uni qayta yaratish shart emas.
3. Neon Console ichidan `Connect` bo'limini oching va PostgreSQL connection string'ni nusxalang. Serverless ulanish uchun Neon tavsiya qilgan pooled connection string'dan foydalaning.
4. Connection string maxfiy ma'lumot. Uni hech kimga yubormang; faqat Netlify Environment Variables'ga qo'ying.

Jadvallar birinchi login/API so'rovida avtomatik yaratiladi. Neon bergan Agent Promptni ishga tushirish shart emas: ushbu loyiha Neon PostgreSQL connection string orqali bazaga ulanadi, backend esa Netlify Functions'da ishlaydi.

## Qadam 2 — GitHub'ga yuklash

1. https://github.com/new sahifasida yangi repository yarating. Masalan: `xodimlar-hisobi-cloud`.
2. Repository'ni `Private` qiling — xodimlar tizimining manba kodini ommaga ochish shart emas.
3. Repository ichida `Add file` → `Upload files` ni bosing.
4. ZIP'ni kompyuterda oching va uning ichidagi barcha fayl/papkalarni yuklang: `public`, `netlify`, `netlify.toml`, `package.json`, `README_UZ.md`, `schema.sql`.
5. `Commit changes` bosing.

## Qadam 3 — Netlify'ga deploy

1. https://app.netlify.com/ ga kiring.
2. `Add new project` → `Import an existing project` → `GitHub` ni tanlang.
3. `xodimlar-hisobi-cloud` repository'sini tanlang.
4. Build settings `netlify.toml` ichidan olinadi. Build command: `npm install --omit=dev && npm run build`; Publish directory: `public`; Functions: `netlify/functions`. `npm run build` frontend va Netlify Functions sintaksisini tekshiradi.
5. `Deploy` ni bosing. Netlify sizga `https://...netlify.app` manzil beradi.

Netlify Functions ishlashi uchun `netlify.toml` va `netlify/functions/` papkasini GitHub repozitoriyda saqlang.

## Qadam 4 — Maxfiy Environment Variables

Netlify project ichida `Project configuration` → `Environment variables` bo'limida quyidagi o'zgaruvchilarni yarating:

| Key | Qiymat |
|---|---|
| `DATABASE_URL` | Neon'dan olgan PostgreSQL connection string |
| `APP_ADMIN_PASSWORD` | O'zingiz tanlagan kamida 14 belgili kuchli parol |
| `APP_SESSION_SECRET` | Tasodifiy 64+ belgili sirli qiymat |
| `TELEGRAM_BOT_TOKEN` | BotFather bergan bot tokeni |
| `TELEGRAM_CHAT_ID` | Hisobot boradigan Telegram chat/guruh ID'si |

`TELEGRAM_BOT_TOKEN` va `TELEGRAM_CHAT_ID` ni hozircha Telegram tayyor bo'lmasa keyin qo'shishingiz mumkin. Bu qiymatlarni hech qachon `public/` ichiga yoki GitHub kodiga yozmang.

PowerShell'da `APP_SESSION_SECRET` yaratish uchun:

```powershell
[Convert]::ToBase64String((1..48 | ForEach-Object { Get-Random -Maximum 256 }))
```

Environment Variables o'zgarganidan keyin Netlify'da yangi deploy/redeploy qiling — Functions yangi maxfiy qiymatlarni olishi uchun kerak.

## Qadam 5 — Saytga kirish

1. Netlify bergan `https://...netlify.app` manzilni oching.
2. `APP_ADMIN_PASSWORD` qiymatini kiriting.
3. Telefonni ulash oynasidan aynan shu HTTPS manzilni nusxalab telefonga yuboring.
4. iPhone'da Safari → Share → Add to Home Screen. Android'da Chrome → Install app.
5. Telefon va kompyuter bir-biridan boshqa internetda bo'lishi mumkin. Ularning ikkalasi ham internetga ulangan bo'lishi kerak.

## Qadam 6 — Eski LAN dasturidagi ma'lumotlarni ko'chirish

1. Eski Windows dasturini ishga tushiring.
2. `Zaxira nusxa` tugmasini bosing. `Xodimlar_zaxira_....json` fayli yuklanadi.
3. Yangi `https://...netlify.app` saytiga admin parol bilan kiring.
4. `Zaxiradan tiklash` → yuklangan JSON faylni tanlang → tasdiqlang.
5. Bulut bilan sinxronlash holati `BULUTGA SAQLANDI` bo'lganini tekshiring.
6. Telefonni ham ochib xodimlar ro'yxati va tanlangan oy hisobotini tekshiring.

**Muhim:** eski papkani va JSON zaxirani yangi bulut bazadagi ma'lumotni tekshirguncha o'chirmang. Import qilingan ma'lumotlar yangi Neon bazasiga yoziladi.

## Qadam 7 — Telegram hisobot

1. Telegram'da `@BotFather` orqali yangi bot yarating va token oling.
2. Botni hisobot yuboriladigan yopiq guruhga qo'shing. Zarur bo'lsa, xabar yuborish ruxsatini bering.
3. Guruh yoki shaxsiy chat ID'sini aniqlash uchun Windows'da `GET_TELEGRAM_CHAT_ID.ps1` faylini PowerShell orqali ishga tushiring. Bot tokenini so'rasa kiriting; u oynada ochiq ko'rsatilmaydi. Avval botga `/start` yuboring yoki bot guruhga qo'shilgan bo'lsa guruhda yangi xabar yozing. Skript chiqargan kerakli `ChatID` ni oling.
4. Netlify Environment Variables'ga `TELEGRAM_BOT_TOKEN` va `TELEGRAM_CHAT_ID` ni kiriting.
5. Netlify'da redeploy qiling.
6. Ilovada `Hisobotlar` bo'limidan xodimni tanlab `Telegram` tugmasini bosing. Yoki yuqoridagi `TG umumiy hisobot` orqali tanlangan oy xulosasini yuboring.

Bot faqat `TELEGRAM_CHAT_ID` ichida ko'rsatilgan chatga yuboradi. Bot tokeni serverda qoladi. Xodim ma'lumotlari maxfiy bo'lgani uchun `TELEGRAM_CHAT_ID` sifatida faqat yopiq, ruxsatli chat/guruhni tanlang.

## Hisoblash formulasi

`Asosiy oylik + qo'shimcha haq − avans − xarajat − jarima = yakuniy qoldiq`.

- Yakuniy qoldiq musbat bo'lsa, korxona xodimga berishi kerak.
- Manfiy bo'lsa, xodim oyligidan ortiq olgan.
- Nol bo'lsa, hisob teng.

## Sinov ro'yxati

- [ ] Netlify URL HTTPS bilan ochiladi.
- [ ] Noto'g'ri admin parol bilan kirishga yo'l qo'yilmaydi.
- [ ] To'g'ri parol bilan boshqaruv paneli ochiladi.
- [ ] Xodim qo'shish, tahrirlash va o'chirish ishlaydi.
- [ ] Avans, xarajat, jarima va qo'shimcha haq saqlanadi.
- [ ] Kompyuterda kiritilgan o'zgarish telefonda chiqadi.
- [ ] Telefonda kiritilgan o'zgarish kompyuterda chiqadi.
- [ ] Excel va A4/PDF hisobot yaratiladi.
- [ ] JSON backup eksport/import ishlaydi.
- [ ] Telegram xodim hisobotini yuboradi.

## Hozircha cheklovlar

- Ilova internetga ulangan holda ishlashi kerak. Internet uzilib qolsa, kiritilgan, hali bulutga yuborilmagan o‘zgarishlar ochiq sahifadagi xotirada qoladi; sahifani yopmang va `BULUTGA SAQLANDI` holati qaytishini kuting.

- Bu release bitta administrator login/parolini ishlatadi; alohida xodim rollari va har bir foydalanuvchiga alohida login keyingi bosqichda qo'shilishi mumkin.
- Telegram hisobotlari hozircha matn ko'rinishida yuboriladi; XLSX/PDF faylni bevosita Telegramga yuborish alohida attachment funksiyasi sifatida keyin qo'shiladi.
- Netlify/Neon akkauntlari foydalanuvchiga tegishli bo'lishi kerak. Bu muhitda akkauntga login qilinmagani sabab haqiqiy domen va bulut bazani men yaratmadim.

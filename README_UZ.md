# NESTWOOD Xodimlar Hisob-kitobi — Cloud V16

Bu versiya eski LAN dasturining xodimlar, oylik, avans, xarajat, jarima, qo'shimcha haq, tarix, Excel, A4/PDF va JSON zaxira funksiyalarini saqlaydi. Saqlash qismi Netlify Functions + Neon PostgreSQL'ga o'tkazilgan.

## Nima o'zgardi

- Bitta `https://...netlify.app` manzil: telefon va kompyuter turli Wi-Fi yoki mobil internetda ishlay oladi.
- Qurilmalar bitta markaziy PostgreSQL bazasidan foydalanadi; o'zgarishlar taxminan 4 soniyada boshqa qurilmaga keladi.
- Administrator paroli bilan himoyalangan kirish; cookie `HttpOnly`, `SameSite=Strict`.
- Xodimlarning shaxsiy ma’lumoti qurilma diskida doimiy saqlanmaydi; yagona asosiy nusxa bulut bazada turadi.
- 8 ta noto'g'ri login urinishidan keyin 15 daqiqalik blok.
- Bir nechta qurilma bir vaqtda o'zgartirish kiritganda `revision` orqali to'qnashuvni aniqlash.
- PWA: iPhone Home Screen va Android/Windows ilova sifatida o'rnatish.
- Asosiy xodim/oylik amallari, tarix, Excel hisobot, A4/PDF va JSON zaxira mavjud.

## Arxitektura

- Frontend: `public/` (HTML/CSS/JS, Netlify static hosting)
- Backend: `netlify/functions/` (serverless API)
- Database: Neon PostgreSQL (`payroll_state` jadvalida amaldagi DB hujjati JSONB ko'rinishida)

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
- [ ] Umumiy PDF yuklanadi; unda barcha xodimlar ro‘yxati va har biriga alohida sahifa bor.
- [ ] Alohida xodim PDF yuklanadi va A4 chop etish oynasi ochiladi.
- [ ] Tarixni butunlay tozalash va xodimni o‘chirish barcha qurilmalarda sinxronlanadi.
- [ ] JSON backup eksport/import ishlaydi.

## Hozircha cheklovlar

- Ilova internetga ulangan holda ishlashi kerak. Internet uzilib qolsa, kiritilgan, hali bulutga yuborilmagan o‘zgarishlar ochiq sahifadagi xotirada qoladi; sahifani yopmang va `BULUTGA SAQLANDI` holati qaytishini kuting.

- Bu release bitta administrator login/parolini ishlatadi; alohida xodim rollari va har bir foydalanuvchiga alohida login keyingi bosqichda qo'shilishi mumkin.
- Netlify/Neon akkauntlari foydalanuvchiga tegishli bo'lishi kerak. Bu muhitda akkauntga login qilinmagani sabab haqiqiy domen va bulut bazani men yaratmadim.


## NESTWOOD Cloud V16 upgrade
- Mobil, planshet va desktop uchun responsive kartochka-jadvallar.
- NESTWOOD wordmark va 3D/liquid-glass ko‘rinish.
- Tarixni tozalash alohida tasdiq bilan bajariladi; filtrni tiklash tarixni o‘chirmaydi.
- Xodim o‘chirilganda xodim, uning hisob yozuvlari va unga bog‘langan tarix yozuvlari tozalanadi. O‘chirish identifikatori sinxronlashda saqlanadi.
- Umumiy A4/PDF chop etish: avval umumiy jadval, keyingi sahifalarda har bir xodimning alohida batafsil hisoboti. Alohida xodim PDF ham mavjud.

“Umumiy PDF yuklash” va “Xodim PDF yuklash” tugmalari PDF faylini bevosita yuklaydi. “Umumiy chop etish” va “Xodim chop etish” tugmalari A4 chop etish oynasini ochadi; printer yoki “Save as PDF”ni tanlang. iPhone’da chop etish oynasidagi Share menyusi orqali Files’ga saqlash mumkin.

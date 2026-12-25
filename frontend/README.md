# سِجِلّ — واجهة إدارة المهام

واجهة أمامية كاملة (React + Vite + TypeScript) للباك-إند ASP.NET Core الموجود في مجلد المشروع الأصلي. الفولدر مستقل تمامًا ولم يُعدّل أي ملف في الباك-إند.

## المتطلبات
- Node.js 20 أو أحدث
- الباك-إند شغّال على العنوان المضبوط في `.env`

## التشغيل

```bash
cd frontend
npm install
npm run dev
```

افتح `http://localhost:5173`.

الصفحات:
- `/register` — إنشاء حساب (ثم تسجيل دخول تلقائي)
- `/login` — تسجيل الدخول
- `/` — لوحة المهام (محمية بالتوكن)

## المزايا
- تسجيل + دخول تلقائي بعد إنشاء الحساب، وحفظ التوكن في `localStorage` مع تحويل تلقائي لصفحة الدخول عند `401`.
- إضافة/تعديل/حذف بتأكيد، وتغيير الحالة مباشرة من الصف.
- **تفاصيل المهمة** عند الضغط على عنوانها (الوصف الكامل، الحالة، الأولوية، الموعد، تاريخ الإضافة، مع إجراءات التعديل والحذف).
- فلترة حسب الحالة والأولوية + ترتيب + بحث، وحالتا فراغ واضحتان.
- **طباعة** بورقة مرتّبة و**تصدير CSV** بترويسة عربية (مع BOM لقراءة صحيحة في Excel) للمهام المعروضة حاليًا.
- تصميم متجاوب للموبايل: تبويبات تُمرَّر أفقيًا، صفوف مرتّبة، أزرار لمس مريحة، ولوحات جانبية بعرض الشاشة كاملًا.

## الربط بالـ API

الإعداد في ملف `.env`:

```env
VITE_API_BASE_URL=https://localhost:7060
VITE_USE_PROXY=true
```

| المتغير | المعنى |
|---|---|
| `VITE_API_BASE_URL` | عنوان الباك-إند الحقيقي. غيّره فقط عند تغيير منفذ/نطاق الـ API. |
| `VITE_USE_PROXY=true` | المتصفح يطلب `/api` وVite يمرّره إلى `VITE_API_BASE_URL`. هذا هو الإعداد الافتراضي لأن الباك-إند **لا يحتوي على CORS**، وبذلك لا نحتاج تعديله. |
| `VITE_USE_PROXY=false` | المتصفح يطلب `VITE_API_BASE_URL/api` مباشرة. استخدمه في الإنتاج بعد تفعيل CORS على الباك-إند. |

> **مهم:** ملف `Properties/launchSettings.json` في الباك-إند يعرّف ملفّي تشغيل:
> - `https` → `https://localhost:7060` (وهو الافتراضي في `.env`)
> - `http` → `http://localhost:5067`
>
> لو شغّلت الباك-إند بـ `dotnet run --launch-profile http`، غيّر `VITE_API_BASE_URL` إلى `http://localhost:5067` وأعد تشغيل `npm run dev`.
> الباك-إند يستخدم `UseHttpsRedirection()`، لذلك عنوان `https` هو الأنسب. شهادة `localhost` الذاتية معتمدة تلقائيًا في الـ proxy (`secure: false`).

### التوكن والجلسة
- بعد `POST /api/auth/login` يُخزَّن التوكن في `localStorage` تحت `sijill:token`، ويُرسل في هيدر `Authorization: Bearer <token>` مع كل طلب محمي.
- أي غياب للتوكن أو استجابة `401` من طلب محمي تُصفّر الجلسة وتحوّل إلى `/login` من مكان واحد (`src/lib/api.ts` + `src/context/AuthContext.tsx`).
- تسجيل الخروج يمسح التوكن فورًا.

### ملاحظة عن شكل البيانات
الباك-إند يُسلسل قيم `Status` و`Priority` كأرقام افتراضيًا:

| Status | القيمة | Priority | القيمة |
|---|---|---|---|
| Pending | `0` | Low | `0` |
| InProgress | `1` | Medium | `1` |
| Completed | `2` | High | `2` |

الواجهة ترسل وتستقبل الأرقام، وتحتوي `parseTask` على تطبيع يقبل الأسماء النصية أيضًا لو تغيّر إعداد الـ serialization في الباك-إند لاحقًا.

سياسة كلمة المرور في ASP.NET Identity الافتراضية تطبّق على `POST /api/auth/register`: ٦ أحرف على الأقل، حرف كبير، حرف صغير، رقم، ورمز خاص. رسائل الأخطاء الإنجليزية القادمة من Identity تُترجم إلى رسائل عربية مفهومة في `src/lib/format.ts`.

## بناء الإنتاج

```bash
npm run build
npm run preview
```

مجلد `dist/` جاهز للاستضافة. عند النشر اختر أحد الخيارين:
- ضع الـ API خلف نفس النطاق تحت `/api` (الأبسط، مع `VITE_USE_PROXY=true`)، أو
- اضبط `VITE_API_BASE_URL` على عنوان الـ API وفعّل CORS في الباك-إند ثم ابنِ بـ `VITE_USE_PROXY=false npm run build`.

> توجيه المسارات في الاستضافة: لأن التطبيق يستخدم `BrowserRouter`، ملف `public/.htaccess` يعمل على Apache (Hostinger)، و`public/404.html` يعمل على GitHub Pages لإرجاع التطبيق عند فتح أي مسار مباشرة.

## النشر المجاني على GitHub Pages (مفعّل)
الريبو منشور على **https://minakamel214.github.io/FirstApi/** عبر `.github/workflows/deploy-pages.yml` (مجاني بالكامل، يتحدّث تلقائيًا مع كل push على `main`).

- البناء يستخدم `VITE_BASE_PATH=/FirstApi/` و`VITE_USE_PROXY=false`، فيعمل `BrowserRouter` على المسار الفرعي `/FirstApi` وترجع `404.html` المسار الأصلي عند فتح `/login` أو `/register` مباشرة.
- الـ API المنشور مجانًا على Railway: `https://sijill-api-production.up.railway.app` (CORS مسموح لنطاق GitHub Pages فقط).
- **لتغيير رابط الـ API:** افتح **Settings → Secrets and variables → Actions → Variables** واضبط `VITE_API_BASE_URL`، ثم شغّل **Actions → Deploy frontend to GitHub Pages → Run workflow**.

## النشر على Hostinger (استضافة ثابتة)

### الطريقة الأولى: نشر تلقائي من GitHub Actions (موصى بها)
الملف `.github/workflows/deploy-hostinger.yml` جاهز في جذر الريبو. من GitHub افتح **Settings → Secrets and variables → Actions**:

**Secrets** (بيانات FTP من hPanel → Websites → FTP Accounts / Access):

| الاسم | القيمة |
|---|---|
| `HOSTINGER_FTP_SERVER` | مضيف FTP، مثل `ftp.yourdomain.com` |
| `HOSTINGER_FTP_USERNAME` | اسم مستخدم FTP |
| `HOSTINGER_FTP_PASSWORD` | كلمة مرور FTP |

**Variables** (قيم عامة):

| الاسم | القيمة |
|---|---|
| `VITE_API_BASE_URL` | رابط الـ API العام، مثل `https://api.yourdomain.com` |
| `VITE_USE_PROXY` | `false` عند طلب الـ API مباشرة، أو `true` لو الـ API خلف `/api` على نفس النطاق |
| `HOSTINGER_DEPLOY_ON_PUSH` | `true` لو عايز النشر يشتغل تلقائيًا مع كل push (اختياري) |
| `HOSTINGER_FTP_PROTOCOL` | `ftps` أو `ftp` (الافتراضي `ftp`) |
| `HOSTINGER_FTP_PORT` | `21` أو `990` لـ FTPS (الافتراضي `21`) |
| `HOSTINGER_SERVER_DIR` | `./public_html/` افتراضيًا، أو مجلد الدومين مثل `./domains/example.com/public_html/` |

بعدها افتح **Actions → Deploy frontend to Hostinger → Run workflow**.

### الطريقة الثانية: رفع يدوي
1. من مجلد `frontend` شغّل `npm run build` بعد ضبط `.env` لرابط الـ API العام و`VITE_USE_PROXY=false`.
2. افتح **hPanel → Websites → File Manager** (أو FTP) واذهب إلى `public_html/`.
3. ارفع **محتويات** مجلد `dist/` (وليس المجلد نفسه): `index.html`، `assets/`، `.htaccess`، `robots.txt` (فعّل «Show hidden files» لو مخفي).

### ربط الـ API المنشور
الواجهة على Hostinger لا تستطيع طلب `localhost`؛ يحتاج الباك-إند أن يكون منشورًا على رابط عام (Hostinger VPS / استضافة تدعم ASP.NET Core، أو أي سيرفر آخر) مع تفعيل CORS للسماح لنطاق Hostinger. لو استضفت الـ API والواجهة على نفس النطاق خلف `/api`، استخدم `VITE_USE_PROXY=true` ولا تحتاج CORS (بشرط تفعيل `mod_proxy` على Apache).

## هيكل الكود

```
frontend/
├── .env / .env.example       إعداد عنوان الـ API
├── vite.config.ts            dev/preview proxy إلى الباك-إند
├── index.html                RTL + تحميل الخطوط + تهيئة الثيم قبل الرسم
└── src/
    ├── lib/                  api.ts (fetch + توكن + 401)، types.ts، format.ts،
    │                         export.ts (CSV)، focus.ts (حصر التركيز)
    ├── context/              AuthContext.tsx، ThemeContext.tsx
    ├── components/           AppHeader، AuthLayout، FilterBar، TaskRow،
    │                         TaskDetailSheet، TaskEditor، ConfirmDialog، Notice…)
    ├── pages/                LoginPage، RegisterPage، DashboardPage
    └── styles/               tokens.css (الألوان/الخطوط/المسافات)، base، layout، components
```

## قرارات التصميم
- **هوية «سِجِلّ»:** واجهة عربية RTL بطابع تحريري؛ خط `Amiri` للعناوين، `IBM Plex Sans Arabic` للنصوص، و`IBM Plex Mono` للتواريخ والأعداد.
- **لوحة محدودة:** ورق معدني بارد + حبر صنوبر + أخضر سرو كلون وظيفي، مع ألوان دلالية للحالة والأولوية فقط. لا تدرّجات، لا ظلال مكررة، ولا كروت بنفس الشكل — الفواصل خطوط رفيعة وصفوف دفتر.
- **Dark mode كامل** محفوظ في `localStorage` ويحترم تفضيل النظام عند أول زيارة، مع تهيئة قبل التحميل لتفادي الوميض.
- **إتاحة الوصول:** تركيز واضح بالكيبورد، رجوع التركيز بعد إغلاق اللوحة أو نافذة التأكيد، حصر التركيز داخل الحوارات، `Escape` للإغلاق، `aria-live` للتنبيهات، وروابط تخطّي للمحتوى.

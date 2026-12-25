# سِجِلّ — To-Do List (API + Frontend)

مشروع كامل: **ASP.NET Core 11 JWT API** + واجهة **سِجِلّ** (React + Vite + TypeScript، عربية RTL).

## التشغيل محليًا

### الباك-إند
```bash
dotnet run
```
الافتراضي يستخدم SQL Server عبر `ConnectionStrings:DefaultConnection` في `appsettings.json`.

علشان تشغّله بـ SQLite بدل SQL Server (من غير تثبيت قاعدة بيانات):
```powershell
$env:ConnectionStrings__DefaultConnection = 'Data Source=./tasks.db'
dotnet run
```
الجداول (Identity + Tasks) بتتعمل تلقائيًا في وضع SQLite.

### الفرونت إند
```bash
cd frontend
npm install
npm run dev      # http://localhost:5173
```
الإعداد في `frontend/.env` (`VITE_API_BASE_URL` + `VITE_USE_PROXY=true` لتمرير `/api` عبر Vite بدون الحاجة لـ CORS).

## النشر المجاني (بدون كارت ائتماني)

| الجزء | الاستضافة | الرابط |
|---|---|---|
| الواجهة | GitHub Pages | https://minakamel214.github.io/FirstApi/ |
| الـ API | Railway Free Plan (Docker) | https://sijill-api-production.up.railway.app |

الاثنان مجانيان بالكامل بلا كارت ائتمان. الواجهة تتحدّث تلقائيًا مع كل push على `main` عبر `.github/workflows/deploy-pages.yml`، والـ API يتحدّث تلقائيًا من نفس الريبو.

### إعداد الـ API على Railway
المشروع `sijill` والخدمة `sijill-api` متصلين بـ `minakamel214/FirstApi` (فرع `main`) ويبنوا `Dockerfile` تلقائيًا، مع متغيرات البيئة:

| Variable | القيمة |
|---|---|
| `ConnectionStrings__DefaultConnection` | `Data Source=/tmp/tasks.db` |
| `Cors__AllowedOrigins` | `https://minakamel214.github.io` |
| `Jwt__Key` | مفتاح سري طويل (٢٠ حرفًا على الأقل) |
| `ASPNETCORE_ENVIRONMENT` | `Production` |

ولتحديث رابط الـ API في الواجهة: ** GitHub → Settings → Secrets and variables → Actions → Variables** ← `VITE_API_BASE_URL`، ثم **Actions → Deploy frontend to GitHub Pages → Run workflow**.

> **ملاحظة الخطة المجانية:** قاعدة SQLite جوّه الحاوية، فالبيانات بتُصفّر عند إعادة النشر، والخدمة بتنام بعد ٥–١٠ دقائق بدون نشاط وتصحى على أول طلب. مناسبة للعرض والتجربة.

## ما اتغير في الباك-إند
تعديلات إضافية فقط بدون كسر السلوك المحلي:
- `Program.cs`: اختيار تلقائي بين SQLite وSQL Server حسب ConnectionString + تفعيل CORS عبر `Cors:AllowedOrigins` + إنشاء جداول SQLite عند أول تشغيل + تجنّب إعادة توجيه HTTPS لما ما يوجدش منفذ HTTPS داخلي.
- `TaskManagerApi.csproj`: إضافة `Microsoft.EntityFrameworkCore.Sqlite`.
- `Controllers/TaskController.cs`: مسار إضافي `[Route("api/tasks")]` بجانب `[Route("api/[controller]")]` عشان `/api/Task` و`/api/tasks` يشتغلوا معًا.
- `Dockerfile` + `.dockerignore` للنشر.

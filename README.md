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
| الـ API | Render Free Web Service (Docker) | `https://<service>.onrender.com` |

### ١. نشر الـ API على Render (مجاني)
1. سجّل دخول على https://render.com بحساب GitHub (مجاني، بدون كارت).
2. **New → Web Service → Connect GitHub repo** واختار `minakamel214/FirstApi`.
3. Render هيكتشف `Dockerfile` تلقائيًا:
   - **Environment**: `Docker`
   - **Dockerfile Path**: `./Dockerfile`
   - **Instance Type**: `Free`
   - **Health Check Path**: `/api/tasks` (اختياري، بيرجع 401 وهذا طبيعي)
4. في **Environment Variables** ضيف:

| Variable | القيمة |
|---|---|
| `ConnectionStrings__DefaultConnection` | `Data Source=/tmp/tasks.db` |
| `Cors__AllowedOrigins` | `https://minakamel214.github.io` |
| `Jwt__Key` | مفتاح سري طويل (٢٠ حرفًا على الأقل) |
| `ASPNETCORE_ENVIRONMENT` | `Production` |

5. اضغط **Create Web Service** وانسخ رابط الـ API (`https://....onrender.com`).

> **ملاحظة الخطة المجانية:** قاعدة SQLite بتتخزن جوّه الحاوية، فالبيانات بتُصفّر عند إعادة النشر أو إعادة تشغيل الحاوية على Render Free. مناسبة للعرض والتجربة؛ لو عايز بيانات دائمة محتاج قاعدة خارجية أو خطة مدفوعة.

### ٢. ربط الواجهة بالـ API المنشور
من GitHub: **Settings → Secrets and variables → Actions → Variables**، عدّل `VITE_API_BASE_URL` إلى رابط Render (`https://....onrender.com`)، ثم شغّل **Actions → Deploy frontend to GitHub Pages → Run workflow**.

بعدها افتح https://minakamel214.github.io/FirstApi/ وسجّل حساب جديد وجرّب المهام ✅

## ما اتغير في الباك-إند
تعديلات إضافية فقط بدون كسر السلوك المحلي:
- `Program.cs`: اختيار تلقائي بين SQLite وSQL Server حسب ConnectionString + تفعيل CORS عبر `Cors:AllowedOrigins` + إنشاء جداول SQLite عند أول تشغيل + تجنّب إعادة توجيه HTTPS لما ما يوجدش منفذ HTTPS داخلي.
- `TaskManagerApi.csproj`: إضافة `Microsoft.EntityFrameworkCore.Sqlite`.
- `Controllers/TaskController.cs`: مسار إضافي `[Route("api/tasks")]` بجانب `[Route("api/[controller]")]` عشان `/api/Task` و`/api/tasks` يشتغلوا معًا.
- `Dockerfile` + `.dockerignore` للنشر.

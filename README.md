<div align="center">

# 🎓 AI Student Platform

**Yapay zekâ destekli kişisel öğrenci koçu**

Çözemediğin sorunun fotoğrafını çek; yapay zekâ konuyu bulsun, adım adım çözsün,
hata defterine kaydetsin; denemelerini, çalışma süreni ve hedeflerini takip edip
sana özel haftalık gelişim raporu hazırlasın.

![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
<br/>
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express_5-000000?style=for-the-badge&logo=express&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
<br/>
![Google Gemini](https://img.shields.io/badge/Gemini_2.5_Flash-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white)
![Cloudinary](https://img.shields.io/badge/Cloudinary-3448C5?style=for-the-badge&logo=cloudinary&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)

</div>

---

## 📱 Ekran Görüntüleri

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/dashboard.png" width="200" alt="Ana sayfa"/><br/><b>Ana Sayfa</b></td>
    <td align="center"><img src="docs/screenshots/stats.png" width="200" alt="İstatistik"/><br/><b>İstatistik</b></td>
    <td align="center"><img src="docs/screenshots/stopwatch.png" width="200" alt="Kronometre"/><br/><b>Kronometre</b></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/add-exam.png" width="200" alt="Deneme ekleme"/><br/><b>Deneme Ekle</b></td>
    <td align="center"><img src="docs/screenshots/exam-timer.png" width="200" alt="Sınav sayacı"/><br/><b>Sınav Sayacı</b></td>
    <td align="center"><img src="docs/screenshots/goals.png" width="200" alt="Hedefler"/><br/><b>Hedefler</b></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/add-question.png" width="200" alt="Yapay zekâ ile soru çözme"/><br/><b>Yapay Zekâ ile Çöz</b></td>
    <td align="center"><img src="docs/screenshots/mistake-book.png" width="200" alt="Hata defteri"/><br/><b>Hata Defterim</b></td>
    <td align="center"><img src="docs/screenshots/profile.png" width="200" alt="Profil"/><br/><b>Profil</b></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/panel-teacher.png" width="200" alt="Öğretmen paneli"/><br/><b>Öğretmen Paneli</b></td>
    <td align="center"><img src="docs/screenshots/student-detail.png" width="200" alt="Öğrenci detayı"/><br/><b>Öğrenci Detayı</b></td>
    <td align="center"><img src="docs/screenshots/panel-parent.png" width="200" alt="Veli paneli"/><br/><b>Veli Paneli</b></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/login.png" width="200" alt="Giriş ekranı"/><br/><b>Giriş</b></td>
    <td align="center"><img src="docs/screenshots/register.png" width="200" alt="Kayıt ekranı"/><br/><b>Kayıt</b></td>
    <td></td>
  </tr>
</table>

<sub>Ekran görüntülerindeki kullanıcı ve sınav verileri örnek verilerdir.</sub>

---

## ✨ Özellikler

### 🤖 Yapay zekâ ile soru çözümü (mikro analiz)
Öğrenci çözemediği sorunun fotoğrafını yükler. Görsel **Cloudinary**'ye kaydedilir ve **Google Gemini 2.5 Flash** modeline gönderilir. Model şu bilgileri JSON olarak döndürür:
- **Konu:** Sorunun ait olduğu konu (örn. Türev, Üçgenler)
- **Çözüm:** Öğrencinin anlayacağı dilde adım adım açıklama
- **İpucu:** Bu tarz sorularda nelere dikkat edilmesi gerektiği

### 📕 Akıllı hata defteri
Analiz edilen her soru; fotoğrafı, dersi, konusu ve yapay zekâ çözümüyle birlikte hata defterine otomatik eklenir.
- Anlaşılan sorular **"Öğrendim"** olarak işaretlenir, ilerleme çubuğunda görünür
- "Tekrar Edilecek / Öğrendim" filtreleri ve soru silme

### 📊 Haftalık koçluk raporu (makro analiz)
Son 7 günün hataları (konulara göre), son 5 denemenin ders netleri ve kronometreyle kaydedilen çalışma süreleri yapay zekâ koçuna gönderilir. Koç şunları içeren kişisel bir **Haftalık Gelişim Raporu** hazırlar; geçmiş raporlar saklanır:
- En çok hata yapılan konu için 🚨 "Kırmızı Alarm"
- Yükselen / düşen dersler ve çalışma süresi–hata ilişkisi
- Başarılı olunan dersler için tebrik
- Önümüzdeki hafta için 3 somut, uygulanabilir görev

### 📝 Deneme sınavı takibi ve istatistikler
- TYT, AYT, LGS ve genel denemeler ders bazında girilir; boş sayısı ve **net otomatik hesaplanır** (YKS'de 4, LGS'de 3 yanlış 1 doğruyu götürür)
- Net gelişim grafiği, bir önceki denemeye göre artış/azalış, ders bazında ortalama net
- Hata defterinde en çok zorlanılan konular

### ⏱️ Kronometre ve çalışma serisi
- Ders seçerek çalışma süresi tutma; sayfa yenilense bile süre kaybolmaz
- Bugünkü toplam süre, son 7 günün grafiği ve **kesintisiz çalışma serisi** (streak)
- Ana sayfada günlük çalışma hedefine ne kadar yaklaşıldığı

### 🎯 Hedefler ve sınav sayacı
- Son tarihli hedefler; tamamlananlar işaretlenir, süresi geçenler uyarılır
- Hazırlanılan sınav ve tarihi seçilir; gün / saat / dakika / saniye geri sayım
- Profilden günlük çalışma hedefi ve hazırlanılan sınav ayarlanır

### 👪 Veli ve öğretmen panelleri
- Kayıt olurken **Öğrenci**, **Veli** veya **Öğretmen** rolü seçilir; veli ve öğretmen girişte doğrudan kendi paneline yönlenir
- Öğrenci, Profil sayfasındaki **6 haneli bağlantı kodunu** velisi veya öğretmeniyle paylaşır; kodla eklenen öğrenci panelde görünür
- Panelde her öğrenci için bugünkü çalışma ve günlük hedef, çalışma serisi, haftalık süre, yeni hatalar ve açık hedefler
- Öğretmene ek olarak **sınıf özeti**: bugün çalışan öğrenci sayısı, haftalık ortalama süre, son deneme net ortalaması
- **Öğrenci detayı**: son 7 günün çalışma grafiği, ders dağılımı, deneme net gelişimi, zorlanılan konular ve son yapay zekâ koçluk raporu
- Veli ve öğretmen öğrenciye **hedef verebilir**; öğrenci bu hedefi kendi listesinde rozetle görür, tamamlayabilir ama silemez
- Erişim tamamen öğrencinin kontrolünde: kodu yenileyebilir, istediği veli/öğretmen bağlantısını kaldırabilir
- Veli/öğretmen yalnızca bağlı olduğu öğrencinin verisini, salt okunur olarak görür (şifre ve e-posta paylaşılmaz)

### 🔐 Güvenli kimlik doğrulama
- Şifreler **bcrypt** ile hash'lenerek saklanır
- Girişte 1 gün geçerli **JWT** token üretilir
- Korumalı tüm uç noktalar token doğrulayan bir middleware'den geçer; her kullanıcı yalnızca kendi verisine erişebilir
- Giriş yapılmadan korumalı sayfalar açılmaz; süresi dolan oturum otomatik kapanır
- Yapay zekâdan gelen HTML, ekrana basılmadan önce **DOMPurify** ile temizlenir
- Yüklenen dosyalar yalnızca görsel olabilir (en fazla 10 MB)
- Rol bazlı yetkilendirme: öğrenci uç noktaları yalnızca `STUDENT`, panel uç noktaları yalnızca `PARENT` / `TEACHER` rolüne açıktır

---

## 🏗️ Mimari

```mermaid
flowchart LR
    U([👩‍🎓 Öğrenci]) --> F["React + Vite<br/>Tailwind CSS"]
    F -- "Axios + JWT" --> B["Express 5 API<br/>TypeScript"]
    B -- Prisma ORM --> DB[(PostgreSQL)]
    B -- "Soru fotoğrafı" --> C[(Cloudinary)]
    B -- "Görsel + prompt" --> G["Google Gemini<br/>2.5 Flash"]
```

### Soru çözme akışı

```mermaid
sequenceDiagram
    actor Ö as Öğrenci
    participant F as Frontend
    participant A as Express API
    participant C as Cloudinary
    participant G as Gemini
    participant D as PostgreSQL

    Ö->>F: Soru fotoğrafı yükler
    F->>A: POST /api/ai/mistake (multipart + JWT)
    A->>C: Görseli yükle
    C-->>A: secure_url
    A->>G: Görsel + öğretmen prompt'u
    G-->>A: { topic, solution, hint }
    A->>D: MistakeLog kaydı
    A-->>F: Analiz sonucu
    F-->>Ö: Konu, adım adım çözüm ve ipucu
```

---

## 🗄️ Veri Modeli

```mermaid
erDiagram
    User ||--o{ ExamResult : "girer"
    User ||--o{ MistakeLog : "kaydeder"
    User ||--o{ AIReport : "alır"
    User ||--o{ Question : "sahip"
    User ||--o{ Goal : "koyar"
    User ||--o{ StudySession : "çalışır"
    User ||--o{ StudentLink : "öğrenci olarak takip edilir"
    User ||--o{ StudentLink : "veli / öğretmen olarak takip eder"
    ExamResult ||--|{ SubjectPerformance : "içerir"

    User {
        string id PK
        string email UK
        string fullName
        enum role "STUDENT | TEACHER | PARENT"
        enum targetExam
        datetime targetExamDate
        int dailyGoalMinutes
        string inviteCode UK
    }
    StudentLink {
        string studentId FK
        string observerId FK
    }
    ExamResult {
        string examName
        enum examType "TYT | AYT | LGS | GENEL_DENEME"
        float totalNet
        float totalScore
    }
    SubjectPerformance {
        string subjectName
        int correctCount
        int wrongCount
        int emptyCount
        float net
    }
    MistakeLog {
        string imageUrl
        string topicTag
        string aiAnalysis
        bool isResolved
    }
    AIReport {
        string title
        string content
    }
    Goal {
        string title
        datetime dueDate
        bool isCompleted
        string assignedById FK "veli/öğretmen verdiyse"
    }
    StudySession {
        string subject
        int durationSeconds
        datetime startedAt
    }
```

---

## 🔌 API Uç Noktaları

Temel adres: `http://localhost:3000/api`

| Metot | Uç nokta | Açıklama | Yetki |
|:-----:|----------|----------|:-----:|
| `POST` | `/auth/register` | Yeni kullanıcı kaydı | – |
| `POST` | `/auth/login` | Giriş yapar, JWT token döner | – |
| `GET` | `/auth/me` | Oturumdaki kullanıcının profili | 🔒 |
| `GET` `PATCH` | `/users/me` | Profil, hazırlanılan sınav, sınav tarihi, günlük hedef | 🔒 |
| `GET` `POST` | `/exams` | Denemeleri listeler / deneme ekler (ders bazında) | 🔒 |
| `DELETE` | `/exams/:id` | Denemeyi siler | 🔒 |
| `GET` | `/ai/mistake` | Hata defterindeki soruları listeler | 🔒 |
| `POST` | `/ai/mistake` | Soru fotoğrafı yükler ve yapay zekâya çözdürür (`image` alanı) | 🔒 |
| `PATCH` `DELETE` | `/ai/mistake/:id` | "Öğrendim" işaretler / sorusu siler | 🔒 |
| `POST` | `/ai/coach` | Haftalık yapay zekâ koçluk raporu oluşturur | 🔒 |
| `GET` | `/ai/reports` | Geçmiş koçluk raporları | 🔒 |
| `POST` | `/study` | Kronometre çalışma oturumunu kaydeder | 🔒 |
| `GET` | `/study/summary?tzOffset=-180` | Bugün, son 7 gün, seri ve ders dağılımı | 🔒 |
| `DELETE` | `/study/:id` | Çalışma oturumunu siler | 🔒 |
| `GET` `POST` | `/goals` | Hedefleri listeler / hedef ekler | 🔒 |
| `PATCH` `DELETE` | `/goals/:id` | Hedefi tamamlar / siler | 🔒 |
| `GET` `POST` | `/links/code` | Öğrencinin bağlantı kodunu gösterir / yeni kod üretir | 🎓 |
| `GET` | `/links/observers` | Öğrenciyi takip eden veli ve öğretmenler | 🎓 |
| `DELETE` | `/links/observers/:id` | Veli/öğretmen bağlantısını kaldırır | 🎓 |
| `GET` | `/panel/students?tzOffset=-180` | Bağlı öğrenciler ve kısa özetleri | 👪 |
| `POST` | `/panel/students` | Bağlantı koduyla öğrenci ekler (`{ "code": "K7M2QX" }`) | 👪 |
| `GET` `DELETE` | `/panel/students/:id` | Öğrenci detayı / öğrenciyi listeden çıkarır | 👪 |
| `POST` | `/panel/students/:id/goals` | Öğrenciye hedef verir | 👪 |
| `DELETE` | `/panel/students/:id/goals/:goalId` | Verdiği hedefi siler | 👪 |

🔒 🎓 👪 işaretli uç noktalar `Authorization: Bearer <token>` başlığı ister. 🎓 yalnızca öğrenci, 👪 yalnızca veli ve öğretmen içindir; diğer kimlik doğrulamalı uç noktalar (sınav, hata defteri, kronometre, hedefler, yapay zekâ) da yalnızca öğrenciye açıktır. Rolü uymayan istek `403` döner.

<details>
<summary><b>Örnek istek: deneme sınavı ekleme</b></summary>

```json
POST /api/exams
{
  "examName": "TYT Deneme 3",
  "examType": "TYT",
  "totalNet": 78.5,
  "totalScore": 412.3,
  "subjects": [
    { "subjectName": "Matematik", "correctCount": 28, "wrongCount": 6, "emptyCount": 6, "net": 26.5 },
    { "subjectName": "Türkçe",    "correctCount": 33, "wrongCount": 4, "emptyCount": 3, "net": 32 }
  ]
}
```
</details>

---

## 🚀 Kurulum

### Gereksinimler
- Node.js 18+
- PostgreSQL
- [Google AI Studio](https://aistudio.google.com/) API anahtarı (Gemini)
- [Cloudinary](https://cloudinary.com/) hesabı

### 1. Depoyu klonla
```bash
git clone https://github.com/esmapasaoglu/AI-Student-Platform.git
cd AI-Student-Platform
```

### 2. Backend
```bash
cd backend
npm install
```

`backend/.env` dosyasını oluştur:

```env
DATABASE_URL="postgresql://KULLANICI:SIFRE@localhost:5432/ai_student_platform"
JWT_SECRET="uzun-ve-tahmin-edilemez-bir-anahtar"
GEMINI_API_KEY="..."
CLOUDINARY_CLOUD_NAME="..."
CLOUDINARY_API_KEY="..."
CLOUDINARY_API_SECRET="..."
PORT=3000
```

Veritabanını hazırla ve sunucuyu başlat:

```bash
npx prisma migrate dev
npm run dev            # http://localhost:3000
```

> 💡 Gemini anahtarını test etmek için: `node src/diagnose.js` (erişilebilen modelleri listeler)

### 3. Frontend
```bash
cd ../frontend
npm install
npm run dev            # http://localhost:5173
```

> Backend farklı bir adreste çalışıyorsa `frontend/.env` içine `VITE_API_URL=https://.../api` yazabilirsin.

---

## 📁 Proje Yapısı

```
AI-Student-Platform/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma          # Veri modeli
│   │   └── migrations/
│   └── src/
│       ├── index.ts               # Express sunucusu
│       ├── routes/                # auth, users, exams, ai, study, goals, links, panel
│       ├── controllers/           # İstek / cevap katmanı
│       ├── services/              # İş mantığı + Gemini entegrasyonu
│       ├── middlewares/           # JWT doğrulama + rol kontrolü
│       ├── lib/prisma.ts          # Ortak veritabanı bağlantısı
│       └── utils/cloudinary.ts    # Görsel yükleme
├── frontend/
│   └── src/
│       ├── pages/                 # Dashboard, Stats, AddExam, Stopwatch, Goals, ExamTimer,
│       │                          # Report, MistakeBook, AddQuestion, Profile, Login, Register,
│       │                          # Panel, StudentDetail (veli / öğretmen)
│       ├── components/            # Üst bar, alt menü, korumalı rota
│       ├── lib/                   # Sınav/ders sabitleri, net hesabı, HTML temizleme
│       ├── services/api.ts        # Axios + otomatik token ekleme
│       └── App.tsx                # Sayfa yönlendirmeleri
└── docs/screenshots/              # README görselleri
```

---

## 🗺️ Yol Haritası

- [x] Kayıt / giriş ve JWT ile oturum yönetimi
- [x] Fotoğraftan yapay zekâ ile soru çözümü
- [x] Hata defteri ("öğrendim" işaretleme, filtre, silme)
- [x] Deneme sınavı girişi ve net hesaplama
- [x] İstatistik ekranı (net gelişimi, ders ortalamaları, zorlanılan konular)
- [x] Yapay zekâ haftalık koçluk raporu ve geçmiş raporlar
- [x] Kronometre, çalışma serisi ve günlük hedef
- [x] Hedefler ve sınav sayacı
- [x] Profil ayarları
- [x] Veli ve öğretmen panelleri (bağlantı kodu, öğrenci takibi, hedef verme)
- [ ] Şifremi unuttum akışı
- [ ] Bildirimler / günlük hatırlatma

---

<div align="center">

Geliştiren: **[Esmanur Paşaoğlu](https://github.com/esmapasaoglu)**

⭐ Projeyi beğendiysen yıldız vermeyi unutma!

</div>

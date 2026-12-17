<div align="center">

# 🎓 AI Student Platform

**Yapay zekâ destekli kişisel öğrenci koçu**

Çözemediğin sorunun fotoğrafını çek; yapay zekâ konuyu bulsun, adım adım çözsün,
hata defterine kaydetsin ve biriken hatalarından sana özel haftalık gelişim raporu hazırlasın.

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
    <td align="center"><img src="docs/screenshots/login.png" width="200" alt="Giriş ekranı"/><br/><b>Giriş</b></td>
    <td align="center"><img src="docs/screenshots/register.png" width="200" alt="Kayıt ekranı"/><br/><b>Kayıt</b></td>
    <td align="center"><img src="docs/screenshots/dashboard.png" width="200" alt="Ana sayfa"/><br/><b>Ana Sayfa</b></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/add-question.png" width="200" alt="Yapay zekâ ile soru çözme"/><br/><b>Yapay Zekâ ile Çöz</b></td>
    <td align="center"><img src="docs/screenshots/mistake-book.png" width="200" alt="Hata defteri"/><br/><b>Hata Defterim</b></td>
    <td></td>
  </tr>
</table>

---

## ✨ Özellikler

### 🤖 Yapay zekâ ile soru çözümü (mikro analiz)
Öğrenci çözemediği sorunun fotoğrafını yükler. Görsel **Cloudinary**'ye kaydedilir ve **Google Gemini 2.5 Flash** modeline gönderilir. Model şu bilgileri JSON olarak döndürür:
- **Konu:** Sorunun ait olduğu konu (örn. Türev, Üçgenler)
- **Çözüm:** Öğrencinin anlayacağı dilde adım adım açıklama
- **İpucu:** Bu tarz sorularda nelere dikkat edilmesi gerektiği

### 📕 Akıllı hata defteri
Analiz edilen her soru, fotoğrafı ve yapay zekâ çözümüyle birlikte öğrencinin hata defterine otomatik eklenir. Geçmiş sorular en yeniden eskiye listelenir.

### 📊 Haftalık koçluk raporu (makro analiz)
Öğrencinin biriken hataları konulara göre gruplanır ve yapay zekâ koçuna gönderilir. Koç şunları içeren kişisel bir **Haftalık Gelişim Raporu** hazırlar:
- En çok hata yapılan konu için 🚨 "Kırmızı Alarm"
- Başarılı olunan dersler için tebrik
- Önümüzdeki hafta için 3 somut, uygulanabilir görev

### 📝 Deneme sınavı takibi
TYT, AYT, LGS ve genel denemelerin sonuçları ders bazında (doğru / yanlış / boş / net) kaydedilir ve listelenir.

### 🔐 Güvenli kimlik doğrulama
- Şifreler **bcrypt** ile hash'lenerek saklanır
- Girişte 1 gün geçerli **JWT** token üretilir
- Korumalı tüm uç noktalar token doğrulayan bir middleware'den geçer
- Kullanıcı rolleri: `STUDENT`, `TEACHER`, `PARENT` (veli–öğrenci ilişkisi veri modelinde hazır)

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
    User |o--o{ User : "veli / öğrenci"
    ExamResult ||--|{ SubjectPerformance : "içerir"

    User {
        string id PK
        string email UK
        string fullName
        enum role "STUDENT | TEACHER | PARENT"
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
```

---

## 🔌 API Uç Noktaları

Temel adres: `http://localhost:3000/api`

| Metot | Uç nokta | Açıklama | Yetki |
|:-----:|----------|----------|:-----:|
| `POST` | `/auth/register` | Yeni kullanıcı kaydı | – |
| `POST` | `/auth/login` | Giriş yapar, JWT token döner | – |
| `GET` | `/auth/me` | Oturumdaki kullanıcı bilgisi | 🔒 |
| `POST` | `/exams` | Deneme sınavı sonucu ekler (ders bazında) | 🔒 |
| `GET` | `/exams` | Öğrencinin sınavlarını listeler | 🔒 |
| `POST` | `/ai/mistake` | Soru fotoğrafı yükler ve yapay zekâya çözdürür (`image` alanı) | 🔒 |
| `GET` | `/ai/mistake` | Hata defterindeki soruları listeler | 🔒 |
| `POST` | `/ai/coach` | Haftalık yapay zekâ koçluk raporu oluşturur | 🔒 |

🔒 işaretli uç noktalar `Authorization: Bearer <token>` başlığı ister.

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
npm install            # ortak paketler (Gemini, Cloudinary, JWT, Multer)
```

### 2. Backend
```bash
cd backend
npm install
npm install bcryptjs   # şifre hash'leme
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
│       ├── routes/                # auth, exam, ai rotaları
│       ├── controllers/           # İstek / cevap katmanı
│       ├── services/              # İş mantığı + Gemini entegrasyonu
│       ├── middlewares/           # JWT doğrulama
│       └── utils/cloudinary.ts    # Görsel yükleme
├── frontend/
│   └── src/
│       ├── pages/                 # Login, Register, Dashboard, AddQuestion, MistakeBook
│       ├── services/api.ts        # Axios + otomatik token ekleme
│       └── App.tsx                # Sayfa yönlendirmeleri
└── docs/screenshots/              # README görselleri
```

---

## 🗺️ Yol Haritası

- [x] Kayıt / giriş ve JWT ile oturum yönetimi
- [x] Fotoğraftan yapay zekâ ile soru çözümü
- [x] Hata defteri
- [x] Deneme sınavı kayıt API'si
- [x] Yapay zekâ haftalık koçluk raporu API'si
- [ ] Haftalık rapor ve istatistik ekranları (grafikler)
- [ ] Sınav sayacı, hedefler ve kronometre ekranları
- [ ] Hata defterinde "öğrendim" işaretleme
- [ ] Veli ve öğretmen panelleri

---

<div align="center">

Geliştiren: **[Esmanur Paşaoğlu](https://github.com/esmapasaoglu)**

⭐ Projeyi beğendiysen yıldız vermeyi unutma!

</div>

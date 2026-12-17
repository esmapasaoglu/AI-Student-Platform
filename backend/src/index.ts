// Bir sunucu oluşturacak ve frontendden gelen istekleri burada karşılaycağız
//Express, Node.js üzerinde çalışan mini bir web sunucusu framework’üdür. Express sunucu kurmayı kolaylaştırır

import express from "express"; //sunucu kurmak için - get post vs tanımlamka için
import cors from "cors"; //frontend backend iletişimi için - güvenlik engelini kaldırır 
import dotenv from "dotenv"; 
import authRoutes from "./routes/auth.routes"; 
import examRoutes from  "./routes/exam.routes";
import aiRoutes from "./routes/ai.routes";
import userRoutes from "./routes/user.routes";
import goalRoutes from "./routes/goal.routes";
import studyRoutes from "./routes/study.routes";
import linkRoutes from "./routes/link.routes";
import panelRoutes from "./routes/panel.routes";

dotenv.config();  //.env dosyasını aktif etme 

const app = express(); //express uygulamasını oluşturma 

const PORT = process.env.PORT || 3000;

// --- MIDDLEWARES (Ara Yazılımlar) ---

app.use(cors()); //frontendin istek atmasına izin verir --Başka domain’lerden gelen isteklere izin veriyorum”
app.use(express.json()); //gelen verileri json formatında okumamızı sağlar

app.use("/api/auth", authRoutes); //(Tüm auth işlemleri /api/auth ile başlayacak)

app.use("/api/exams",examRoutes); //(Tüm exam işlemleri /api/exams ile başlayacak)

app.use("/api/ai", aiRoutes);

app.use("/api/users", userRoutes); // profil ve hedef ayarları

app.use("/api/goals", goalRoutes); // hedefler

app.use("/api/study", studyRoutes); // kronometre çalışma oturumları

app.use("/api/links", linkRoutes); // öğrencinin bağlantı kodu ve velisi/öğretmenleri

app.use("/api/panel", panelRoutes); // veli ve öğretmen paneli

//--- TEST ROTASI---
// Tarayıcıdan http://localhost:3000 adresine gidince bu çalışacak.
app.get("/", (req, res) => {
  res.status(200).json({
    message: "AI Student Platform API Çalışıyor! 🚀",
    timestamp: new Date(),
  });
});
// --- SUNUCUYU AYAĞA KALDIRMA ---
app.listen(PORT, () => {
    console.log(`✅ Sunucu http://localhost:${PORT} adresinde çalışıyor.`);
});

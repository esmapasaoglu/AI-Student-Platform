import { Router } from "express";
import { uploadAndAnalyzeMistake, createCoachReport, getMistakeLogs } from "../controllers/ai.controller"; // getMistakeLogs eklendi
import { authenticateToken } from "../middlewares/auth.middleware";
import multer from "multer"; // dosya yükleme kütüphanesi

const router = Router();
// yeni bir router nesne oluşturuyor. bu routera endpointler ekleyeceğiz

// multer ayarı. resmi hafızada tutmasını sağlarız 
const upload = multer({ storage: multer.memoryStorage() });
// neden memoryStorage = dosyayı ramde tutar. temiz geçici. direkt bufferdan cloudinaryye stream et 

// Tüm rotalar şifreli (Token) giriş ister
router.use(authenticateToken); 

// --- GET İSTEĞİ: GEÇMİŞ HATALARI GETİR ---
router.get("/mistake", getMistakeLogs);

// --- POST İSTEĞİ: SORU YÜKLE VE ANALİZ ET ---
router.post("/mistake", upload.single("image"), uploadAndAnalyzeMistake);
// single("image") = Tek dosya kabul et, form field adı "image" olmalı . dosyayı req.file içine koyar 

// --- POST İSTEĞİ: KOÇLUK RAPORU İSTE ---
router.post("/coach", createCoachReport); 

export default router;
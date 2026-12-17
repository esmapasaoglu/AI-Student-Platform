import { Router, Request, Response, NextFunction } from "express";
import multer from "multer"; // dosya yükleme kütüphanesi
import {
  uploadAndAnalyzeMistake,
  createCoachReport,
  getReports,
  getMistakeLogs,
  updateMistake,
  deleteMistake,
} from "../controllers/ai.controller";
import { authenticateToken, requireRole } from "../middlewares/auth.middleware";

const router = Router();

// Resim RAM'de tutulur (memoryStorage) ve doğrudan Cloudinary'ye stream edilir.
// Sadece görsel dosyalar, en fazla 10 MB.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith("image/")) cb(null, true);
    else cb(new Error("Sadece görsel dosyası yüklenebilir!"));
  },
});

// Multer hatalarını (büyük dosya, yanlış tür) anlaşılır bir cevaba çevirir
const handleUpload = (req: Request, res: Response, next: NextFunction) =>
  upload.single("image")(req, res, (err: any) => {
    if (!err) return next();
    const message = err.code === "LIMIT_FILE_SIZE" ? "Görsel en fazla 10 MB olabilir!" : err.message;
    res.status(400).json({ error: message });
  });

// Tüm rotalar şifreli (Token) giriş ister
router.use(authenticateToken, requireRole("STUDENT"));

router.get("/mistake", getMistakeLogs); // Hata defteri
router.post("/mistake", handleUpload, uploadAndAnalyzeMistake); // Soru yükle ve analiz et
router.patch("/mistake/:id", updateMistake); // "Öğrendim" işaretle
router.delete("/mistake/:id", deleteMistake); // Hata defterinden sil

router.post("/coach", createCoachReport); // Haftalık koçluk raporu oluştur
router.get("/reports", getReports); // Geçmiş raporlar

export default router;

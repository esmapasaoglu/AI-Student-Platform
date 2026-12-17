import { Router } from "express";
import { addSession, studySummary, removeSession } from "../controllers/study.controller";
import { authenticateToken } from "../middlewares/auth.middleware";

const router = Router();
router.use(authenticateToken);

router.post("/", addSession); // Kronometreden gelen çalışma oturumunu kaydet
router.get("/summary", studySummary); // Bugün, haftalık grafik, seri, ders dağılımı
router.delete("/:id", removeSession); // Yanlış kaydedilen oturumu sil

export default router;

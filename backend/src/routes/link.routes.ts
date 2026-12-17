import { Router } from "express";
import { authenticateToken, requireRole } from "../middlewares/auth.middleware";
import { myInviteCode, newInviteCode, myObservers, deleteObserver } from "../controllers/link.controller";

// Öğrencinin bağlantı kodu ve kendisini takip eden veli/öğretmenler
const router = Router();
router.use(authenticateToken, requireRole("STUDENT"));

router.get("/code", myInviteCode); // Bağlantı kodumu göster (yoksa oluştur)
router.post("/code", newInviteCode); // Yeni kod üret
router.get("/observers", myObservers); // Beni takip edenler
router.delete("/observers/:id", deleteObserver); // Bağlantıyı kaldır

export default router;

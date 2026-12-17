import { Router } from "express";
import { getGoals, addGoal, editGoal, removeGoal } from "../controllers/goal.controller";
import { authenticateToken, requireRole } from "../middlewares/auth.middleware";

const router = Router();
router.use(authenticateToken, requireRole("STUDENT")); // sadece öğrenciler

router.get("/", getGoals); // Hedefleri listele
router.post("/", addGoal); // Yeni hedef
router.patch("/:id", editGoal); // Tamamlandı işaretle / başlık değiştir
router.delete("/:id", removeGoal); // Hedefi sil

export default router;

import { Router } from "express";
import { authenticateToken, requireRole } from "../middlewares/auth.middleware";
import {
  panelStudents, addStudent, removeStudent, studentOverview, assignGoal, removeAssignedGoal,
} from "../controllers/link.controller";

// Veli ve öğretmen paneli
const router = Router();
router.use(authenticateToken, requireRole("PARENT", "TEACHER"));

router.get("/students", panelStudents); // Bağlı öğrenciler + kısa özet
router.post("/students", addStudent); // Bağlantı koduyla öğrenci ekle
router.delete("/students/:id", removeStudent); // Öğrenciyi listeden çıkar
router.get("/students/:id", studentOverview); // Öğrenci detayı (çalışma, deneme, hata, hedef, rapor)
router.post("/students/:id/goals", assignGoal); // Öğrenciye hedef ver
router.delete("/students/:id/goals/:goalId", removeAssignedGoal); // Verdiğim hedefi sil

export default router;

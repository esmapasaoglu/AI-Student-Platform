import {Router} from "express";//Router, HTTP isteklerini (GET, POST, PUT, DELETE) yönetmemizi sağlar
import { addExam, listExams, removeExam } from "../controllers/exam.controller";
import { authenticateToken, requireRole } from "../middlewares/auth.middleware";

const router = Router();

//bu dosyadaki tüm rotalar için token zorunlu olsun
router.use(authenticateToken, requireRole("STUDENT")); // Her istekte önce token, sonra rol kontrolü (sadece öğrenciler)

// POST /api/exams -> Sınav Ekle
router.post("/",addExam);

//GET  /api/exams -> Sınavları Getir
router.get("/", listExams);

// DELETE /api/exams/:id -> Sınavı Sil
router.delete("/:id", removeExam);

export default router;
import { Router } from "express";
import { register ,login, getMe } from "../controllers/auth.controller";
import { authenticateToken } from "../middlewares/auth.middleware";

const router = Router();

// POST isteği geldiğinde "register" fonksiyonunu çalıştır
// Adres: /api/auth/register olacak
router.post("/register", register);
router.post("/login",login);
router.get("/me", authenticateToken, getMe); //Araya "authenticateToken" koyduk. Artık bu adrese kimse elini kolunu sallayarak giremez!

export default router; //Yeni bir router oluşturur. Artık bu router içine route’lar tanımlayabiliriz
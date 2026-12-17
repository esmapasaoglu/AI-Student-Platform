import { Router } from "express";
import { getMyProfile, updateMyProfile } from "../controllers/user.controller";
import { authenticateToken } from "../middlewares/auth.middleware";

const router = Router();
router.use(authenticateToken);

router.get("/me", getMyProfile); // Profil + sınav hedefi + günlük hedef
router.patch("/me", updateMyProfile); // Profil ayarlarını güncelle

export default router;

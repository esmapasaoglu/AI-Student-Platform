import { Response } from "express";
import { AuthRequest } from "../middlewares/auth.middleware";
import { getProfile, updateProfile } from "../services/user.service";

// GET /api/users/me
export const getMyProfile = async (req: AuthRequest, res: Response) => {
  try {
    res.status(200).json({ user: await getProfile(req.user.id) });
  } catch (error: any) {
    res.status(404).json({ error: error.message });
  }
};

// PATCH /api/users/me
export const updateMyProfile = async (req: AuthRequest, res: Response) => {
  try {
    const user = await updateProfile(req.user.id, req.body);
    res.status(200).json({ message: "Profil güncellendi!", user });
  } catch (error: any) {
    res.status(400).json({ error: error.message || "Profil güncellenemedi." });
  }
};

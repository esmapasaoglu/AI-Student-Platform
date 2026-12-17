import { Response } from "express";
import { AuthRequest } from "../middlewares/auth.middleware";
import { createSession, getSummary, deleteSession } from "../services/study.service";

// POST /api/study
export const addSession = async (req: AuthRequest, res: Response) => {
  try {
    const session = await createSession(req.user.id, req.body);
    res.status(201).json({ message: "Çalışma kaydedildi!", data: session });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

// GET /api/study/summary?tzOffset=-180
export const studySummary = async (req: AuthRequest, res: Response) => {
  try {
    const raw = Number(req.query.tzOffset);
    const tzOffset = Number.isFinite(raw) && Math.abs(raw) <= 14 * 60 ? raw : -180; // varsayılan: Türkiye
    res.status(200).json(await getSummary(req.user.id, tzOffset));
  } catch {
    res.status(500).json({ error: "Çalışma özeti getirilemedi." });
  }
};

// DELETE /api/study/:id
export const removeSession = async (req: AuthRequest, res: Response) => {
  try {
    await deleteSession(req.user.id, String(req.params.id));
    res.status(200).json({ message: "Oturum silindi." });
  } catch (error: any) {
    res.status(404).json({ error: error.message });
  }
};

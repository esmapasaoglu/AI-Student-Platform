import { Response } from "express";
import { AuthRequest } from "../middlewares/auth.middleware";
import { listGoals, createGoal, updateGoal, deleteGoal } from "../services/goal.service";

const statusFor = (msg: string) => (msg === "Hedef bulunamadı!" ? 404 : msg.includes("silemezsin") ? 403 : 400);

export const getGoals = async (req: AuthRequest, res: Response) => {
  try {
    res.status(200).json({ data: await listGoals(req.user.id) });
  } catch {
    res.status(500).json({ error: "Hedefler getirilemedi." });
  }
};

export const addGoal = async (req: AuthRequest, res: Response) => {
  try {
    res.status(201).json({ message: "Hedef eklendi!", data: await createGoal(req.user.id, req.body) });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const editGoal = async (req: AuthRequest, res: Response) => {
  try {
    res.status(200).json({ data: await updateGoal(req.user.id, String(req.params.id), req.body) });
  } catch (error: any) {
    res.status(statusFor(error.message)).json({ error: error.message });
  }
};

export const removeGoal = async (req: AuthRequest, res: Response) => {
  try {
    await deleteGoal(req.user.id, String(req.params.id));
    res.status(200).json({ message: "Hedef silindi." });
  } catch (error: any) {
    res.status(statusFor(error.message)).json({ error: error.message });
  }
};

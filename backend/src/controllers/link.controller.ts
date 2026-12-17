import { Response } from "express";
import { AuthRequest } from "../middlewares/auth.middleware";
import {
  getInviteCode, regenerateInviteCode, listObservers, removeObserver,
  joinByCode, unlinkStudent, assertLinked, listStudentsWithSummary,
} from "../services/link.service";
import { getStudentOverview } from "../services/panel.service";
import { createGoal, deleteAssignedGoal } from "../services/goal.service";

const tz = (req: AuthRequest) => {
  const raw = Number(req.query.tzOffset);
  return Number.isFinite(raw) && Math.abs(raw) <= 14 * 60 ? raw : -180;
};
const notFound = (msg: string) => msg.includes("bulunamadı");

// ---- ÖĞRENCİ: /api/links ----

export const myInviteCode = async (req: AuthRequest, res: Response) => {
  try {
    res.status(200).json({ code: await getInviteCode(req.user.id) });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const newInviteCode = async (req: AuthRequest, res: Response) => {
  try {
    res.status(200).json({ code: await regenerateInviteCode(req.user.id) });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const myObservers = async (req: AuthRequest, res: Response) => {
  res.status(200).json({ data: await listObservers(req.user.id) });
};

export const deleteObserver = async (req: AuthRequest, res: Response) => {
  try {
    await removeObserver(req.user.id, String(req.params.id));
    res.status(200).json({ message: "Bağlantı kaldırıldı." });
  } catch (error: any) {
    res.status(404).json({ error: error.message });
  }
};

// ---- VELİ / ÖĞRETMEN: /api/panel ----

export const panelStudents = async (req: AuthRequest, res: Response) => {
  try {
    res.status(200).json({ data: await listStudentsWithSummary(req.user.id, tz(req)) });
  } catch {
    res.status(500).json({ error: "Öğrenciler getirilemedi." });
  }
};

export const addStudent = async (req: AuthRequest, res: Response) => {
  try {
    const student = await joinByCode(req.user.id, req.body.code);
    res.status(201).json({ message: `${student.fullName} listene eklendi!`, data: student });
  } catch (error: any) {
    res.status(notFound(error.message) ? 404 : 400).json({ error: error.message });
  }
};

export const removeStudent = async (req: AuthRequest, res: Response) => {
  try {
    await unlinkStudent(req.user.id, String(req.params.id));
    res.status(200).json({ message: "Öğrenci listenden çıkarıldı." });
  } catch (error: any) {
    res.status(404).json({ error: error.message });
  }
};

export const studentOverview = async (req: AuthRequest, res: Response) => {
  try {
    const studentId = String(req.params.id);
    await assertLinked(req.user.id, studentId);
    res.status(200).json(await getStudentOverview(studentId, tz(req)));
  } catch (error: any) {
    res.status(notFound(error.message) ? 404 : 500).json({ error: error.message });
  }
};

// Veli/öğretmen öğrenciye hedef verir
export const assignGoal = async (req: AuthRequest, res: Response) => {
  try {
    const studentId = String(req.params.id);
    await assertLinked(req.user.id, studentId);
    const goal = await createGoal(studentId, req.body, req.user.id);
    res.status(201).json({ message: "Hedef öğrenciye eklendi!", data: goal });
  } catch (error: any) {
    res.status(notFound(error.message) ? 404 : 400).json({ error: error.message });
  }
};

export const removeAssignedGoal = async (req: AuthRequest, res: Response) => {
  try {
    const studentId = String(req.params.id);
    await assertLinked(req.user.id, studentId);
    await deleteAssignedGoal(req.user.id, studentId, String(req.params.goalId));
    res.status(200).json({ message: "Hedef silindi." });
  } catch (error: any) {
    res.status(404).json({ error: error.message });
  }
};

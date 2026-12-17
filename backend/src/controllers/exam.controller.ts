import { Response } from "express";
import { AuthRequest } from "../middlewares/auth.middleware"; // AuthRequest tipini buradan alıyoruz
import { createExamResult, getStudentExams, deleteExamResult } from "../services/exam.service";

// Sınav Ekle
export const addExam = async (req: AuthRequest, res: Response) => {
  try {
    // 1. Kullanıcı ID'sini al (Middleware koyduğumuz için bu kesin var)
    const userId = req.user.id;
    
    // 2. Servisi çağır
    const result = await createExamResult(userId, req.body);

    res.status(201).json({
      message: "Deneme sınavı başarıyla eklendi!",
      data: result,
    });
  } catch (error: any) {
    res.status(400).json({ error: error.message || "Sınav eklenirken hata oluştu." });
  }
};

// Sınavları Listele
export const listExams = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user.id;
    const exams = await getStudentExams(userId);

    res.status(200).json(exams);
  } catch (error: any) {
    res.status(500).json({ error: "Sınavlar getirilemedi." });
  }
};

// Sınav Sil
export const removeExam = async (req: AuthRequest, res: Response) => {
  try {
    await deleteExamResult(req.user.id, String(req.params.id));
    res.status(200).json({ message: "Sınav silindi." });
  } catch (error: any) {
    res.status(404).json({ error: error.message });
  }
};

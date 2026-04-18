import { Response } from "express";
import { AuthRequest } from "../middlewares/auth.middleware"; // AuthRequest tipini buradan alıyoruz
import { createExamResult, getStudentExams } from "../services/exam.service";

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
    res.status(500).json({ error: error.message || "Sınav eklenirken hata oluştu." });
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
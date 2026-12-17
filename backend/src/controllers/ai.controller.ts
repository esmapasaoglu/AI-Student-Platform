import { Response } from "express";
import { AuthRequest } from "../middlewares/auth.middleware";
import prisma from "../lib/prisma";
import cloudinary from "../utils/cloudinary";
import { analyzeMistakeImage, generateCoachingReport } from "../services/ai.service";
import { getSummary } from "../services/study.service";

const WEEK = 7 * 24 * 60 * 60 * 1000;

// A. RESİM YÜKLEME VE ANALİZ (POST /api/ai/mistake)
export const uploadAndAnalyzeMistake = async (req: AuthRequest, res: Response) => {
  try {
    const file = req.file;
    if (!file) return res.status(400).json({ error: "Resim yüklenmedi!" });

    // 1. Cloudinary'ye yükle ve 2. yapay zekaya gönder (ikisi aynı anda çalışır)
    const [uploadResult, aiResult] = await Promise.all([
      new Promise<any>((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: "student_mistakes" },
          (error, result) => (result ? resolve(result) : reject(error))
        );
        stream.end(file.buffer);
      }),
      analyzeMistakeImage(file.buffer, file.mimetype),
    ]);

    // 3. Veritabanına kaydet
    const savedMistake = await prisma.mistakeLog.create({
      data: {
        imageUrl: uploadResult.secure_url,
        lessonName: aiResult.lesson || "Genel",
        topicTag: aiResult.topic,
        aiAnalysis: aiResult.solution + "<br/><br/><strong>İpucu:</strong> " + aiResult.hint,
        studentId: req.user.id,
      },
    });

    res.status(201).json({ message: "Analiz tamamlandı!", data: savedMistake });
  } catch (error: any) {
    console.error("Hata:", error);
    res.status(500).json({ error: "İşlem başarısız." });
  }
};

// B. KOÇLUK RAPORU OLUŞTUR (POST /api/ai/coach)
export const createCoachReport = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user.id;

    // 1. Son 7 gündeki hataları konulara göre grupla
    const mistakeStats = await prisma.mistakeLog.groupBy({
      by: ["topicTag"],
      where: { studentId: userId, createdAt: { gte: new Date(Date.now() - WEEK) } },
      _count: { id: true },
    });

    // 2. Son 5 deneme ve son 7 günün çalışma süreleri
    const [recentExams, study, user] = await Promise.all([
      prisma.examResult.findMany({
        where: { studentId: userId },
        orderBy: { examDate: "desc" },
        take: 5,
        include: { subjects: true },
      }),
      getSummary(userId, -180),
      prisma.user.findUnique({ where: { id: userId } }),
    ]);

    if (mistakeStats.length === 0 && recentExams.length === 0 && study.weekMinutes === 0) {
      return res.status(200).json({
        message: "Rapor için henüz yeterli veri yok. Soru çözdür, deneme ekle veya kronometreyle çalış!",
      });
    }

    // 3. AI koçuna gönder
    const reportContent = await generateCoachingReport(user?.fullName || "Öğrenci", {
      mistakesByTopic: mistakeStats.map((m) => ({ topic: m.topicTag || "Genel", count: m._count.id })),
      recentExams: recentExams.map((e) => ({
        examName: e.examName,
        examType: e.examType,
        totalNet: e.totalNet,
        subjects: e.subjects.map((s) => ({ subjectName: s.subjectName, net: s.net })),
      })),
      studyMinutesBySubject: study.subjects,
    });

    // 4. Raporu kaydet
    const savedReport = await prisma.aIReport.create({
      data: { title: "Haftalık Akıllı Koçluk Raporu", content: reportContent, userId },
    });

    res.status(200).json({ message: "Rapor hazır!", report: savedReport });
  } catch (error) {
    console.error("Koçluk raporu hatası:", error);
    res.status(500).json({ error: "Koçluk servisi şu an meşgul." });
  }
};

// C. GEÇMİŞ KOÇLUK RAPORLARI (GET /api/ai/reports)
export const getReports = async (req: AuthRequest, res: Response) => {
  try {
    const reports = await prisma.aIReport.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: "desc" },
    });
    res.status(200).json({ data: reports });
  } catch {
    res.status(500).json({ error: "Raporlar getirilemedi." });
  }
};

// D. GEÇMİŞ HATALARI / SORULARI GETİR (GET /api/ai/mistake)
export const getMistakeLogs = async (req: AuthRequest, res: Response) => {
  try {
    const mistakes = await prisma.mistakeLog.findMany({
      where: { studentId: req.user.id },
      orderBy: { createdAt: "desc" },
    });
    res.status(200).json({ data: mistakes });
  } catch (error) {
    console.error("Geçmiş hatalar çekilirken hata:", error);
    res.status(500).json({ error: "Veriler getirilemedi." });
  }
};

// E. "ÖĞRENDİM" İŞARETLE (PATCH /api/ai/mistake/:id)
export const updateMistake = async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    if (typeof req.body.isResolved !== "boolean") {
      return res.status(400).json({ error: "isResolved alanı true/false olmalı." });
    }
    const mistake = await prisma.mistakeLog.findFirst({ where: { id, studentId: req.user.id } });
    if (!mistake) return res.status(404).json({ error: "Soru bulunamadı!" });

    const updated = await prisma.mistakeLog.update({
      where: { id },
      data: { isResolved: req.body.isResolved },
    });
    res.status(200).json({ data: updated });
  } catch {
    res.status(500).json({ error: "Soru güncellenemedi." });
  }
};

// F. HATA DEFTERİNDEN SİL (DELETE /api/ai/mistake/:id)
export const deleteMistake = async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    const mistake = await prisma.mistakeLog.findFirst({ where: { id, studentId: req.user.id } });
    if (!mistake) return res.status(404).json({ error: "Soru bulunamadı!" });

    await prisma.mistakeLog.delete({ where: { id } });
    res.status(200).json({ message: "Soru hata defterinden silindi." });
  } catch {
    res.status(500).json({ error: "Soru silinemedi." });
  }
};

import { Response } from "express";
import { AuthRequest } from "../middlewares/auth.middleware";
import { PrismaClient } from "@prisma/client";
import cloudinary from "../utils/cloudinary";
import { analyzeMistakeImage, generateCoachingReport } from "../services/ai.service";

const prisma = new PrismaClient();

// A. RESİM YÜKLEME VE ANALİZ (POST /api/ai/mistake)
export const uploadAndAnalyzeMistake = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.file) return res.status(400).json({ error: "Resim yüklenmedi!" });

    // 1. Cloudinary'ye Yükle
    const uploadResult = await new Promise<any>((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            { folder: "student_mistakes" },
            (error, result) => { if (result) resolve(result); else reject(error); }
        );
        if (!req.file) {
          return res.status(400).json({ message: "Dosya yüklenmedi" });
        }

        stream.end(req.file.buffer);
    });

    // 2. AI'a Gönder (Analiz Et)
    const aiResult = await analyzeMistakeImage(req.file.buffer, req.file.mimetype);

    // 3. Veritabanına Kaydet
    const savedMistake = await prisma.mistakeLog.create({
      data: {
        imageUrl: uploadResult.secure_url,
        lessonName: "Belirleniyor...", 
        topicTag: aiResult.topic, 
        aiAnalysis: aiResult.solution + "<br/><br/><strong>İpucu:</strong> " + aiResult.hint,
        studentId: req.user.id
      }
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

    // 1. Son 7 gündeki hataları çek ve Konulara Göre Grupla
    const stats = await prisma.mistakeLog.groupBy({
      by: ['topicTag'],
      where: {
        studentId: userId,
      },
      _count: { id: true }
    });

    if (stats.length === 0) {
      return res.status(200).json({ message: "Henüz yeterli hata verisi yok." });
    }

    // 2. Öğrenci bilgisini al
    const user = await prisma.user.findUnique({ where: { id: userId } });

    // 3. AI Koçuna Gönder
    const reportContent = await generateCoachingReport(user?.fullName || "Öğrenci", stats);

    // 4. Raporu Kaydet
    const savedReport = await prisma.aIReport.create({
        data: {
            title: "Haftalık Akıllı Koçluk Raporu",
            content: reportContent,
            userId: userId
        }
    });

    res.status(200).json({ message: "Rapor hazır!", report: savedReport });

  } catch (error) {
    res.status(500).json({ error: "Koçluk servisi şu an meşgul." });
  }
}; // İŞTE EKSİK OLAN HAYAT KURTARICI PARANTEZ BURADA! :)

// C. GEÇMİŞ HATALARI / SORULARI GETİR (GET /api/ai/mistake)
export const getMistakeLogs = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user.id;

    // Kullanıcının geçmiş sorularını veritabanından çek, en yeniler en üstte olsun
    const mistakes = await prisma.mistakeLog.findMany({
      where: {
        studentId: userId,
      },
      orderBy: {
        createdAt: 'desc', 
      },
    });

    res.status(200).json({ data: mistakes });
  } catch (error) {
    console.error("Geçmiş hatalar çekilirken hata:", error);
    res.status(500).json({ error: "Veriler getirilemedi." });
  }
};
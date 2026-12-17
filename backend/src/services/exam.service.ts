import { ExamType } from "@prisma/client";
import prisma from "../lib/prisma";


// Deneme Sınavı Ekleme Fonksiyonu
export const createExamResult = async (userId: string, data: any) => {
  const { examName, examType, totalNet, totalScore, subjects, examDate } = data;

  // Basit doğrulama: eksik veya hatalı veri veritabanına gitmesin
  if (!examName || typeof examName !== "string") throw new Error("Deneme adı gerekli!");
  if (!Object.values(ExamType).includes(examType)) throw new Error("Geçersiz sınav türü!");
  if (!Array.isArray(subjects) || subjects.length === 0) throw new Error("En az bir ders girilmeli!");
  if (!Number.isFinite(Number(totalNet))) throw new Error("Toplam net sayı olmalı!");

  // Prisma ile veritabanına kayıt atıyoruz
  const newExam = await prisma.examResult.create({
    data: {
      examName,
      examType, // "TYT", "AYT" vs.
      totalNet: Number(totalNet),
      totalScore: Number(totalScore) || 0,
      ...(examDate ? { examDate: new Date(examDate) } : {}),
      studentId: userId, // Bu sınavı kim oldu? (Token'dan gelen ID)
      
      // SİHİRLİ KISIM: Sınavı oluştururken altına dersleri de ekliyoruz
      subjects: {
        create: subjects.map((sub: any) => ({
          subjectName: sub.subjectName, // Örn: "Matematik"
          correctCount: Number(sub.correctCount) || 0,
          wrongCount: Number(sub.wrongCount) || 0,
          emptyCount: Number(sub.emptyCount) || 0,
          net: Number(sub.net) || 0
        })),
      },
    },
    // Kaydettikten sonra dersleri de bana geri göster
    include: {
      subjects: true,
    },
  });

  return newExam;
};

// Öğrencinin tüm sınavlarını getirme fonksiyonu (Bunu da aradan çıkaralım)
export const getStudentExams = async (userId: string) => {
  return await prisma.examResult.findMany({
    where: { studentId: userId },
    include: { subjects: true }, // Ders detaylarını da getir
    orderBy: { examDate: 'desc' } // En yeni sınav en üstte olsun
  });
};

// Deneme sınavını silme (dersleri Cascade ile birlikte silinir)
export const deleteExamResult = async (userId: string, examId: string) => {
  const exam = await prisma.examResult.findFirst({ where: { id: examId, studentId: userId } });
  if (!exam) throw new Error("Sınav bulunamadı!");
  await prisma.examResult.delete({ where: { id: examId } });
};

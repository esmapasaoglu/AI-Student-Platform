import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Deneme Sınavı Ekleme Fonksiyonu
export const createExamResult = async (userId: string, data: any) => {
  const { examName, examType, totalNet, totalScore, subjects } = data;

  // Prisma ile veritabanına kayıt atıyoruz
  const newExam = await prisma.examResult.create({
    data: {
      examName,
      examType, // "TYT", "AYT" vs.
      totalNet,
      totalScore,
      studentId: userId, // Bu sınavı kim oldu? (Token'dan gelen ID)
      
      // SİHİRLİ KISIM: Sınavı oluştururken altına dersleri de ekliyoruz
      subjects: {
        create: subjects.map((sub: any) => ({
          subjectName: sub.subjectName, // Örn: "Matematik"
          correctCount: sub.correctCount,
          wrongCount: sub.wrongCount,
          emptyCount: sub.emptyCount,
          net: sub.net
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
import { randomInt } from "crypto";
import prisma from "../lib/prisma";
import { getSummary } from "./study.service";

// Karışmayan karakterler (0/O, 1/I yok)
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const newCode = () => Array.from({ length: 6 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");

const setUniqueCode = async (studentId: string) => {
  for (let i = 0; i < 5; i++) {
    try {
      const user = await prisma.user.update({ where: { id: studentId }, data: { inviteCode: newCode() } });
      return user.inviteCode!;
    } catch (e: any) {
      if (e.code !== "P2002") throw e; // P2002 = kod çakıştı, tekrar dene
    }
  }
  throw new Error("Kod oluşturulamadı, tekrar dene.");
};

// ---- ÖĞRENCİ TARAFI ----

export const getInviteCode = async (studentId: string) => {
  const user = await prisma.user.findUnique({ where: { id: studentId } });
  return user?.inviteCode || setUniqueCode(studentId);
};

// Yeni kod üretir; eski kod artık kullanılamaz (mevcut bağlantılar silinmez)
export const regenerateInviteCode = (studentId: string) => setUniqueCode(studentId);

export const listObservers = async (studentId: string) => {
  const links = await prisma.studentLink.findMany({
    where: { studentId },
    include: { observer: { select: { id: true, fullName: true, role: true } } },
    orderBy: { createdAt: "asc" },
  });
  return links.map((l) => ({ ...l.observer, linkedAt: l.createdAt }));
};

export const removeObserver = async (studentId: string, observerId: string) => {
  const { count } = await prisma.studentLink.deleteMany({ where: { studentId, observerId } });
  if (count === 0) throw new Error("Bağlantı bulunamadı!");
};

// ---- VELİ / ÖĞRETMEN TARAFI ----

export const joinByCode = async (observerId: string, rawCode: string) => {
  const code = String(rawCode || "").trim().toUpperCase();
  if (code.length !== 6) throw new Error("Bağlantı kodu 6 karakter olmalı!");

  const student = await prisma.user.findUnique({ where: { inviteCode: code } });
  if (!student || student.role !== "STUDENT") throw new Error("Bu koda ait öğrenci bulunamadı!");

  const existing = await prisma.studentLink.findUnique({
    where: { studentId_observerId: { studentId: student.id, observerId } },
  });
  if (existing) throw new Error("Bu öğrenci zaten listende!");

  await prisma.studentLink.create({ data: { studentId: student.id, observerId } });
  return { id: student.id, fullName: student.fullName };
};

export const unlinkStudent = async (observerId: string, studentId: string) => {
  const { count } = await prisma.studentLink.deleteMany({ where: { studentId, observerId } });
  if (count === 0) throw new Error("Öğrenci bulunamadı!");
};

// Veli/öğretmen sadece bağlı olduğu öğrencinin verisini görebilir
export const assertLinked = async (observerId: string, studentId: string) => {
  const link = await prisma.studentLink.findUnique({ where: { studentId_observerId: { studentId, observerId } } });
  if (!link) throw new Error("Öğrenci bulunamadı!");
};

// Panel ana ekranı: bağlı öğrencilerin kısa özeti
export const listStudentsWithSummary = async (observerId: string, tzOffset: number) => {
  const links = await prisma.studentLink.findMany({
    where: { observerId },
    include: { student: { select: { id: true, fullName: true, targetExam: true, targetExamDate: true, dailyGoalMinutes: true } } },
    orderBy: { createdAt: "asc" },
  });
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  return Promise.all(
    links.map(async ({ student }) => {
      const [study, lastExam, mistakesThisWeek, openGoals] = await Promise.all([
        getSummary(student.id, tzOffset),
        prisma.examResult.findFirst({ where: { studentId: student.id }, orderBy: { examDate: "desc" } }),
        prisma.mistakeLog.count({ where: { studentId: student.id, createdAt: { gte: weekAgo } } }),
        prisma.goal.count({ where: { userId: student.id, isCompleted: false } }),
      ]);
      return {
        ...student,
        todayMinutes: study.todayMinutes,
        weekMinutes: study.weekMinutes,
        streak: study.streak,
        lastExam: lastExam && { examName: lastExam.examName, examType: lastExam.examType, totalNet: lastExam.totalNet, examDate: lastExam.examDate },
        mistakesThisWeek,
        openGoals,
      };
    })
  );
};

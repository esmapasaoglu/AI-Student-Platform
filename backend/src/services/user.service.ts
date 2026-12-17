import { ExamType } from "@prisma/client";
import prisma from "../lib/prisma";

// Şifre ASLA dışarı verilmez; profil için gereken alanlar seçilir
const profileSelect = {
  id: true,
  email: true,
  fullName: true,
  role: true,
  targetExam: true,
  targetExamDate: true,
  dailyGoalMinutes: true,
  createdAt: true,
};

export const getProfile = async (userId: string) => {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: profileSelect });
  if (!user) throw new Error("Kullanıcı bulunamadı!");
  return user;
};

export const updateProfile = async (userId: string, data: any) => {
  const update: any = {};

  if (data.fullName !== undefined) {
    if (typeof data.fullName !== "string" || data.fullName.trim() === "") {
      throw new Error("Ad soyad boş bırakılamaz!");
    }
    update.fullName = data.fullName.trim();
  }

  if (data.targetExam !== undefined) {
    if (data.targetExam !== null && !Object.values(ExamType).includes(data.targetExam)) {
      throw new Error("Geçersiz sınav türü!");
    }
    update.targetExam = data.targetExam;
  }

  if (data.targetExamDate !== undefined) {
    if (data.targetExamDate === null || data.targetExamDate === "") {
      update.targetExamDate = null;
    } else {
      const date = new Date(data.targetExamDate);
      if (isNaN(date.getTime())) throw new Error("Geçersiz sınav tarihi!");
      update.targetExamDate = date;
    }
  }

  if (data.dailyGoalMinutes !== undefined) {
    const minutes = Number(data.dailyGoalMinutes);
    if (!Number.isInteger(minutes) || minutes < 10 || minutes > 960) {
      throw new Error("Günlük hedef 10 ile 960 dakika arasında olmalı!");
    }
    update.dailyGoalMinutes = minutes;
  }

  return prisma.user.update({ where: { id: userId }, data: update, select: profileSelect });
};

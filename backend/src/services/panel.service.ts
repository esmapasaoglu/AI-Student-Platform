import prisma from "../lib/prisma";
import { getSummary } from "./study.service";

// Öğrenci detay ekranı için tüm verileri tek seferde toplar (salt okunur)
export const getStudentOverview = async (studentId: string, tzOffset: number) => {
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [student, study, exams, mistakeTotal, mistakeResolved, mistakesThisWeek, topics, goals, latestReport] = await Promise.all([
    prisma.user.findUnique({
      where: { id: studentId },
      select: { id: true, fullName: true, targetExam: true, targetExamDate: true, dailyGoalMinutes: true, createdAt: true },
    }),
    getSummary(studentId, tzOffset),
    prisma.examResult.findMany({ where: { studentId }, orderBy: { examDate: "desc" }, take: 10, include: { subjects: true } }),
    prisma.mistakeLog.count({ where: { studentId } }),
    prisma.mistakeLog.count({ where: { studentId, isResolved: true } }),
    prisma.mistakeLog.count({ where: { studentId, createdAt: { gte: weekAgo } } }),
    prisma.mistakeLog.groupBy({ by: ["topicTag"], where: { studentId }, _count: { id: true } }),
    prisma.goal.findMany({
      where: { userId: studentId },
      orderBy: [{ isCompleted: "asc" }, { createdAt: "desc" }],
      include: { assignedBy: { select: { fullName: true, role: true } } },
    }),
    prisma.aIReport.findFirst({ where: { userId: studentId }, orderBy: { createdAt: "desc" } }),
  ]);

  return {
    student,
    study: { todayMinutes: study.todayMinutes, weekMinutes: study.weekMinutes, streak: study.streak, last7Days: study.last7Days, subjects: study.subjects },
    exams,
    mistakes: {
      total: mistakeTotal,
      resolved: mistakeResolved,
      thisWeek: mistakesThisWeek,
      topTopics: topics
        .map((t) => ({ topic: t.topicTag || "Genel", count: t._count.id }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5),
    },
    goals,
    latestReport,
  };
};

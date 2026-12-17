import prisma from "../lib/prisma";

const DAY = 24 * 60 * 60 * 1000;

export const createSession = async (userId: string, data: any) => {
  const subject = typeof data.subject === "string" ? data.subject.trim() : "";
  const durationSeconds = Number(data.durationSeconds);
  const startedAt = data.startedAt ? new Date(data.startedAt) : new Date(Date.now() - durationSeconds * 1000);

  if (!subject) throw new Error("Ders seçilmeli!");
  if (!Number.isInteger(durationSeconds) || durationSeconds < 60) {
    throw new Error("En az 1 dakikalık çalışma kaydedilebilir!");
  }
  if (durationSeconds > 12 * 60 * 60) throw new Error("Tek oturum 12 saati geçemez!");
  if (isNaN(startedAt.getTime())) throw new Error("Geçersiz başlangıç zamanı!");

  return prisma.studySession.create({ data: { subject, durationSeconds, startedAt, userId } });
};

/**
 * Çalışma özeti: bugün, son 7 gün (gün gün), seri (streak) ve ders dağılımı.
 * tzOffset: tarayıcının getTimezoneOffset() değeri (dakika). Günler öğrencinin
 * kendi saatine göre hesaplanır; Türkiye için -180.
 */
export const getSummary = async (userId: string, tzOffset: number) => {
  const offsetMs = -tzOffset * 60 * 1000;
  const dayKey = (d: Date) => new Date(d.getTime() + offsetMs).toISOString().slice(0, 10);

  const sessions = await prisma.studySession.findMany({
    where: { userId, startedAt: { gte: new Date(Date.now() - 365 * DAY) } },
    orderBy: { startedAt: "desc" },
  });

  const secondsByDay = new Map<string, number>();
  for (const s of sessions) {
    const key = dayKey(s.startedAt);
    secondsByDay.set(key, (secondsByDay.get(key) || 0) + s.durationSeconds);
  }

  const todayKey = dayKey(new Date());

  // Son 7 gün (bugün dahil), eskiden yeniye
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const key = dayKey(new Date(Date.now() - (6 - i) * DAY));
    return { date: key, minutes: Math.round((secondsByDay.get(key) || 0) / 60) };
  });

  // Seri: bugünden (bugün henüz çalışılmadıysa dünden) geriye kesintisiz çalışılan gün sayısı
  let streak = 0;
  let cursor = secondsByDay.has(todayKey) ? 0 : 1;
  while (secondsByDay.has(dayKey(new Date(Date.now() - cursor * DAY)))) {
    streak++;
    cursor++;
  }

  // Son 7 günün ders dağılımı
  const weekStart = last7Days[0].date;
  const bySubject = new Map<string, number>();
  for (const s of sessions) {
    if (dayKey(s.startedAt) < weekStart) continue;
    bySubject.set(s.subject, (bySubject.get(s.subject) || 0) + s.durationSeconds);
  }

  return {
    todayMinutes: Math.round((secondsByDay.get(todayKey) || 0) / 60),
    weekMinutes: last7Days.reduce((t, d) => t + d.minutes, 0),
    streak,
    last7Days,
    subjects: [...bySubject.entries()]
      .map(([subject, seconds]) => ({ subject, minutes: Math.round(seconds / 60) }))
      .sort((a, b) => b.minutes - a.minutes),
    todaySessions: sessions.filter((s) => dayKey(s.startedAt) === todayKey),
  };
};

export const deleteSession = async (userId: string, id: string) => {
  const session = await prisma.studySession.findFirst({ where: { id, userId } });
  if (!session) throw new Error("Oturum bulunamadı!");
  await prisma.studySession.delete({ where: { id } });
};

import prisma from "../lib/prisma";

export const listGoals = (userId: string) =>
  prisma.goal.findMany({
    where: { userId },
    // Önce tamamlanmamışlar, sonra en yeniler
    orderBy: [{ isCompleted: "asc" }, { createdAt: "desc" }],
  });

export const createGoal = async (userId: string, data: any) => {
  const title = typeof data.title === "string" ? data.title.trim() : "";
  if (!title) throw new Error("Hedef başlığı boş bırakılamaz!");
  if (title.length > 200) throw new Error("Hedef başlığı en fazla 200 karakter olabilir!");

  let dueDate: Date | null = null;
  if (data.dueDate) {
    dueDate = new Date(data.dueDate);
    if (isNaN(dueDate.getTime())) throw new Error("Geçersiz tarih!");
  }

  return prisma.goal.create({ data: { title, dueDate, userId } });
};

// Sadece hedefin sahibi değiştirebilir / silebilir
const findOwnGoal = async (userId: string, id: string) => {
  const goal = await prisma.goal.findFirst({ where: { id, userId } });
  if (!goal) throw new Error("Hedef bulunamadı!");
  return goal;
};

export const updateGoal = async (userId: string, id: string, data: any) => {
  await findOwnGoal(userId, id);
  const update: any = {};
  if (typeof data.isCompleted === "boolean") update.isCompleted = data.isCompleted;
  if (typeof data.title === "string" && data.title.trim()) update.title = data.title.trim();
  return prisma.goal.update({ where: { id }, data: update });
};

export const deleteGoal = async (userId: string, id: string) => {
  await findOwnGoal(userId, id);
  await prisma.goal.delete({ where: { id } });
};

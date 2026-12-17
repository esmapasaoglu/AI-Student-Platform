import prisma from "../lib/prisma";

export const listGoals = (userId: string) =>
  prisma.goal.findMany({
    where: { userId },
    include: { assignedBy: { select: { fullName: true, role: true } } },
    // Önce tamamlanmamışlar, sonra en yeniler
    orderBy: [{ isCompleted: "asc" }, { createdAt: "desc" }],
  });

export const createGoal = async (userId: string, data: any, assignedById?: string) => {
  const title = typeof data.title === "string" ? data.title.trim() : "";
  if (!title) throw new Error("Hedef başlığı boş bırakılamaz!");
  if (title.length > 200) throw new Error("Hedef başlığı en fazla 200 karakter olabilir!");

  let dueDate: Date | null = null;
  if (data.dueDate) {
    dueDate = new Date(data.dueDate);
    if (isNaN(dueDate.getTime())) throw new Error("Geçersiz tarih!");
  }

  return prisma.goal.create({
    data: { title, dueDate, userId, assignedById },
    include: { assignedBy: { select: { fullName: true, role: true } } },
  });
};

// Sadece hedefin sahibi değiştirebilir / silebilir
const findOwnGoal = async (userId: string, id: string) => {
  const goal = await prisma.goal.findFirst({ where: { id, userId } });
  if (!goal) throw new Error("Hedef bulunamadı!");
  return goal;
};

export const updateGoal = async (userId: string, id: string, data: any) => {
  const goal = await findOwnGoal(userId, id);
  const update: any = {};
  if (typeof data.isCompleted === "boolean") update.isCompleted = data.isCompleted;
  if (typeof data.title === "string" && data.title.trim() && !goal.assignedById) update.title = data.title.trim();
  return prisma.goal.update({ where: { id }, data: update });
};

export const deleteGoal = async (userId: string, id: string) => {
  const goal = await findOwnGoal(userId, id);
  // Veli/öğretmenin verdiği hedefi öğrenci silemez, sadece tamamlayabilir
  if (goal.assignedById) throw new Error("Veli/öğretmeninin verdiği hedefi silemezsin.");
  await prisma.goal.delete({ where: { id } });
};

// Veli/öğretmen sadece kendi verdiği hedefi silebilir
export const deleteAssignedGoal = async (assignedById: string, studentId: string, id: string) => {
  const { count } = await prisma.goal.deleteMany({ where: { id, userId: studentId, assignedById } });
  if (count === 0) throw new Error("Hedef bulunamadı!");
};

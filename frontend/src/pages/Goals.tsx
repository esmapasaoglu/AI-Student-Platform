import { useEffect, useState } from "react";
import { Flag, Plus, Trash2, Check, CalendarDays } from "lucide-react";
import api, { errorMessage } from "../services/api";
import PageHeader from "../components/PageHeader";

interface Goal {
  id: string;
  title: string;
  dueDate: string | null;
  isCompleted: boolean;
  assignedBy: { fullName: string; role: "PARENT" | "TEACHER" } | null;
}

export default function Goals() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [now] = useState(() => Date.now()); // "süresi geçti" kontrolü için

  useEffect(() => {
    api
      .get("/goals")
      .then((res) => setGoals(res.data.data))
      .finally(() => setIsLoading(false));
  }, []);

  const addGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const res = await api.post("/goals", { title, dueDate: dueDate || null });
      setGoals((g) => [res.data.data, ...g]);
      setTitle("");
      setDueDate("");
    } catch (err) {
      setError(errorMessage(err, "Hedef eklenemedi."));
    }
  };

  const toggle = async (goal: Goal) => {
    // Önce ekranda güncelle (hızlı his), hata olursa geri al
    setGoals((g) => g.map((x) => (x.id === goal.id ? { ...x, isCompleted: !x.isCompleted } : x)));
    try {
      await api.patch(`/goals/${goal.id}`, { isCompleted: !goal.isCompleted });
    } catch {
      setGoals((g) => g.map((x) => (x.id === goal.id ? goal : x)));
    }
  };

  const remove = async (id: string) => {
    const prev = goals;
    setGoals((g) => g.filter((x) => x.id !== id));
    try {
      await api.delete(`/goals/${id}`);
    } catch {
      setGoals(prev);
    }
  };

  const done = goals.filter((g) => g.isCompleted).length;
  const sorted = [...goals].sort((a, b) => Number(a.isCompleted) - Number(b.isCompleted));

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fdfbfb] to-[#f4efff] font-sans text-textDark pb-10">
      <PageHeader title="Hedefler" icon={<Flag className="w-6 h-6 text-green-500" />} />

      <div className="px-6 mt-6 space-y-5">
        {/* İlerleme özeti */}
        {goals.length > 0 && (
          <div className="bg-white rounded-3xl p-5 shadow-sm">
            <div className="flex justify-between text-sm mb-2">
              <span className="font-semibold">Tamamlanan hedefler</span>
              <span className="text-textGray">
                {done} / {goals.length}
              </span>
            </div>
            <div className="w-full bg-green-100 rounded-full h-3">
              <div className="bg-green-500 h-3 rounded-full transition-all duration-500" style={{ width: `${(done / goals.length) * 100}%` }} />
            </div>
          </div>
        )}

        {/* Yeni hedef formu */}
        <form onSubmit={addGoal} className="bg-white rounded-3xl p-5 shadow-sm space-y-3">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Örn: Bu hafta 200 paragraf sorusu çöz"
            maxLength={200}
            className="w-full px-4 py-3 rounded-2xl bg-gray-50 border border-transparent focus:border-primary focus:bg-white outline-none text-sm"
          />
          <div className="flex gap-2">
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              aria-label="Son tarih (isteğe bağlı)"
              className="flex-1 px-4 py-3 rounded-2xl bg-gray-50 border border-transparent focus:border-primary focus:bg-white outline-none text-sm text-textGray"
            />
            <button type="submit" disabled={!title.trim()} className="px-5 bg-primary text-white rounded-2xl font-bold flex items-center gap-1 disabled:opacity-50">
              <Plus className="w-5 h-5" /> Ekle
            </button>
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
        </form>

        {/* Hedef listesi */}
        {isLoading ? (
          <p className="text-center text-textGray py-6 animate-pulse">Hedeflerin yükleniyor... ⏳</p>
        ) : goals.length === 0 ? (
          <div className="text-center py-10 text-textGray">
            <Flag className="w-10 h-10 mx-auto text-green-300 mb-3" />
            <p className="font-semibold text-textDark">Henüz hedefin yok</p>
            <p className="text-sm mt-1">Küçük ve ölçülebilir hedefler koymak motivasyonu artırır.</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {sorted.map((goal) => {
              const overdue = goal.dueDate && !goal.isCompleted && new Date(goal.dueDate).getTime() < now - 86400000;
              return (
                <li key={goal.id} className="bg-white rounded-3xl p-4 shadow-sm flex items-center gap-3">
                  <button
                    onClick={() => toggle(goal)}
                    aria-label={goal.isCompleted ? "Tamamlanmadı olarak işaretle" : "Tamamlandı olarak işaretle"}
                    className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center border-2 transition-colors ${
                      goal.isCompleted ? "bg-green-500 border-green-500 text-white" : "border-gray-300 hover:border-green-500"
                    }`}
                  >
                    {goal.isCompleted && <Check className="w-5 h-5" />}
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium ${goal.isCompleted ? "line-through text-textGray" : ""}`}>{goal.title}</p>
                    {goal.assignedBy && (
                      <span className="inline-block mt-1 text-[10px] font-semibold bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">
                        {goal.assignedBy.role === "TEACHER" ? "👩‍🏫 Öğretmenin" : "👪 Velin"}: {goal.assignedBy.fullName}
                      </span>
                    )}
                    {goal.dueDate && (
                      <p className={`text-xs mt-1 flex items-center gap-1 ${overdue ? "text-red-500" : "text-textGray"}`}>
                        <CalendarDays className="w-3 h-3" />
                        {new Date(goal.dueDate).toLocaleDateString("tr-TR", { day: "numeric", month: "long" })}
                        {overdue && " · süresi geçti"}
                      </p>
                    )}
                  </div>
                  {!goal.assignedBy && (
                    <button onClick={() => remove(goal.id)} aria-label="Hedefi sil" className="p-2 text-gray-300 hover:text-red-500 transition-colors">
                      <Trash2 className="w-5 h-5" />
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

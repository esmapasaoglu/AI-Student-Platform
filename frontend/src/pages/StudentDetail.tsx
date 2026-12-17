import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { User, Flame, Clock, BookOpen, CalendarDays, Flag, Check, Trash2, Plus, ClipboardList, ChevronDown, UserMinus } from "lucide-react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import api, { errorMessage } from "../services/api";
import PageHeader from "../components/PageHeader";
import { EXAM_LABELS, formatMinutes, type ExamType } from "../lib/constants";
import { ROLE_LABELS, type Role } from "../lib/auth";
import { safeHtml } from "../lib/sanitize";

interface Overview {
  student: { id: string; fullName: string; targetExam: ExamType | null; targetExamDate: string | null; dailyGoalMinutes: number };
  study: { todayMinutes: number; weekMinutes: number; streak: number; last7Days: { date: string; minutes: number }[]; subjects: { subject: string; minutes: number }[] };
  exams: { id: string; examName: string; examType: ExamType; examDate: string; totalNet: number; subjects: { subjectName: string; net: number }[] }[];
  mistakes: { total: number; resolved: number; thisWeek: number; topTopics: { topic: string; count: number }[] };
  goals: { id: string; title: string; dueDate: string | null; isCompleted: boolean; assignedById: string | null; assignedBy: { fullName: string; role: Role } | null }[];
  latestReport: { title: string; content: string; createdAt: string } | null;
}

const DAY_NAMES = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];

export default function StudentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState("");
  const [goalTitle, setGoalTitle] = useState("");
  const [goalDate, setGoalDate] = useState("");
  const [goalError, setGoalError] = useState("");
  const [showReport, setShowReport] = useState(false);
  const [now] = useState(() => Date.now());
  const [myId] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "{}").id as string | undefined;
    } catch {
      return undefined;
    }
  });

  const load = () =>
    api
      .get(`/panel/students/${id}`, { params: { tzOffset: new Date().getTimezoneOffset() } })
      .then((res) => setData(res.data))
      .catch((err) => setError(errorMessage(err, "Öğrenci bilgileri getirilemedi.")));

  useEffect(() => {
    window.scrollTo(0, 0);
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const assignGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    setGoalError("");
    try {
      await api.post(`/panel/students/${id}/goals`, { title: goalTitle, dueDate: goalDate || null });
      setGoalTitle("");
      setGoalDate("");
      load();
    } catch (err) {
      setGoalError(errorMessage(err, "Hedef eklenemedi."));
    }
  };

  const deleteGoal = async (goalId: string) => {
    await api.delete(`/panel/students/${id}/goals/${goalId}`).catch(() => {});
    load();
  };

  const unlink = async () => {
    if (!confirm(`${data?.student.fullName} listenden çıkarılsın mı?`)) return;
    await api.delete(`/panel/students/${id}`);
    navigate("/panel");
  };

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#fdfbfb] to-[#f4efff]">
        <PageHeader title="Öğrenci" />
        <p className="text-center text-textGray mt-10">{error}</p>
      </div>
    );
  }
  if (!data) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#fdfbfb] to-[#f4efff]">
        <PageHeader title="Öğrenci" />
        <p className="text-center text-textGray mt-10 animate-pulse">Yükleniyor... ⏳</p>
      </div>
    );
  }

  const { student, study, exams, mistakes, goals, latestReport } = data;
  const daysLeft = student.targetExamDate ? Math.ceil((new Date(student.targetExamDate).getTime() - now) / 86400000) : null;
  const studyChart = study.last7Days.map((d) => ({ day: DAY_NAMES[new Date(d.date + "T12:00:00").getDay()], dakika: d.minutes }));
  const netChart = [...exams].reverse().map((e, i) => ({ name: `${i + 1}`, net: e.totalNet, title: e.examName }));
  // Net grafiği ekseni: 10'un katlarına yuvarlanmış düzenli aralık
  const nets = exams.map((e) => e.totalNet);
  const netLo = nets.length ? Math.max(0, Math.floor((Math.min(...nets) - 5) / 10) * 10) : 0;
  const netHi = nets.length ? Math.ceil((Math.max(...nets) + 5) / 10) * 10 : 10;
  const netStep = netHi - netLo > 40 ? 20 : 10;
  const netTicks = Array.from({ length: Math.floor((netHi - netLo) / netStep) + 1 }, (_, i) => netLo + i * netStep);
  const progress = Math.min(100, Math.round((study.todayMinutes / student.dailyGoalMinutes) * 100));

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fdfbfb] to-[#f4efff] font-sans text-textDark pb-10">
      <PageHeader
        title={student.fullName}
        icon={<User className="w-6 h-6 text-primary" />}
        action={
          <button onClick={unlink} aria-label="Öğrenciyi listeden çıkar" className="p-2 text-gray-300 hover:text-red-500">
            <UserMinus className="w-5 h-5" />
          </button>
        }
      />

      <div className="px-6 mt-6 space-y-5">
        {/* Bugün + sınav */}
        <div className="bg-gradient-to-br from-primary to-purple-500 rounded-4xl p-5 text-white shadow-soft">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs opacity-90">Bugün çalışma</p>
              <p className="text-3xl font-bold">{formatMinutes(study.todayMinutes)}</p>
              <p className="text-xs opacity-90 mt-1">günlük hedef {formatMinutes(student.dailyGoalMinutes)}</p>
            </div>
            {daysLeft !== null && daysLeft >= 0 && student.targetExam && (
              <div className="bg-white/20 rounded-2xl px-3 py-2 text-center">
                <p className="text-xl font-bold leading-none">{daysLeft}</p>
                <p className="text-[10px] opacity-90 mt-1 flex items-center gap-1">
                  <CalendarDays className="w-3 h-3" /> {EXAM_LABELS[student.targetExam]}'ye gün
                </p>
              </div>
            )}
          </div>
          <div className="w-full bg-white/25 rounded-full h-2 mt-4">
            <div className="bg-white h-2 rounded-full" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white rounded-3xl p-4 shadow-sm">
            <Flame className={`w-5 h-5 ${study.streak ? "text-orange-500" : "text-gray-300"}`} />
            <p className="text-lg font-bold mt-1">{study.streak} gün</p>
            <p className="text-[10px] text-textGray">seri</p>
          </div>
          <div className="bg-white rounded-3xl p-4 shadow-sm">
            <Clock className="w-5 h-5 text-purple-500" />
            <p className="text-lg font-bold mt-1">{formatMinutes(study.weekMinutes)}</p>
            <p className="text-[10px] text-textGray">bu hafta</p>
          </div>
          <div className="bg-white rounded-3xl p-4 shadow-sm">
            <BookOpen className="w-5 h-5 text-rose-500" />
            <p className="text-lg font-bold mt-1">
              {mistakes.resolved}/{mistakes.total}
            </p>
            <p className="text-[10px] text-textGray">öğrenilen soru</p>
          </div>
        </div>

        {/* Son 7 gün çalışma */}
        <div className="bg-white rounded-3xl p-5 shadow-sm">
          <p className="font-semibold text-sm mb-3">Son 7 gün çalışma (dakika)</p>
          <div className="h-36">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={studyChart}>
                <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis hide />
                <Tooltip cursor={{ fill: "#f4efff" }} />
                <Bar dataKey="dakika" fill="#9b87f5" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          {study.subjects.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {study.subjects.map((s) => (
                <span key={s.subject} className="text-xs bg-purple-50 text-purple-700 px-3 py-1 rounded-full">
                  {s.subject} · {formatMinutes(s.minutes)}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Denemeler */}
        <div className="bg-white rounded-3xl p-5 shadow-sm">
          <p className="font-semibold text-sm mb-3">Deneme netleri</p>
          {exams.length === 0 ? (
            <p className="text-sm text-textGray">Henüz deneme girilmemiş.</p>
          ) : (
            <>
              {exams.length > 1 && (
                <div className="h-36 mb-3">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={netChart}>
                      <CartesianGrid stroke="#f3f4f6" vertical={false} />
                      <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={12} />
                      <YAxis width={30} tickLine={false} axisLine={false} fontSize={12} domain={[netLo, netHi]} ticks={netTicks} />
                      <Tooltip formatter={(v) => [v, "Net"]} labelFormatter={(_, p) => p?.[0]?.payload?.title ?? ""} />
                      <Line type="monotone" dataKey="net" stroke="#9b87f5" strokeWidth={3} dot={{ r: 4, fill: "#9b87f5" }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
              <ul className="divide-y divide-gray-100">
                {exams.slice(0, 5).map((e) => (
                  <li key={e.id} className="py-2 flex justify-between text-sm">
                    <span>
                      {e.examName} <span className="text-textGray text-xs">· {new Date(e.examDate).toLocaleDateString("tr-TR")}</span>
                    </span>
                    <span className="font-semibold">{e.totalNet} net</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        {/* Zorlandığı konular */}
        {mistakes.topTopics.length > 0 && (
          <div className="bg-white rounded-3xl p-5 shadow-sm">
            <p className="font-semibold text-sm mb-1">Zorlandığı konular</p>
            <p className="text-xs text-textGray mb-3">Bu hafta {mistakes.thisWeek} yeni soru hata defterine eklendi.</p>
            <ul className="space-y-2">
              {mistakes.topTopics.map((t) => (
                <li key={t.topic}>
                  <div className="flex justify-between text-sm mb-1">
                    <span>{t.topic}</span>
                    <span className="text-textGray">{t.count} soru</span>
                  </div>
                  <div className="w-full bg-rose-50 rounded-full h-2">
                    <div className="bg-rose-400 h-2 rounded-full" style={{ width: `${(t.count / mistakes.topTopics[0].count) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Hedefler */}
        <div className="bg-white rounded-3xl p-5 shadow-sm">
          <p className="font-semibold text-sm mb-3 flex items-center gap-2">
            <Flag className="w-4 h-4 text-green-500" /> Hedefler
          </p>
          <form onSubmit={assignGoal} className="space-y-2 mb-4">
            <input
              value={goalTitle}
              onChange={(e) => setGoalTitle(e.target.value)}
              placeholder="Öğrenciye hedef ver (Örn: 50 türev sorusu)"
              maxLength={200}
              className="w-full px-4 py-3 rounded-2xl bg-gray-50 border border-transparent focus:border-primary focus:bg-white outline-none text-sm"
            />
            <div className="flex gap-2">
              <input
                type="date"
                value={goalDate}
                onChange={(e) => setGoalDate(e.target.value)}
                aria-label="Son tarih"
                className="flex-1 px-4 py-2 rounded-2xl bg-gray-50 outline-none text-sm text-textGray"
              />
              <button type="submit" disabled={!goalTitle.trim()} className="px-4 bg-primary text-white rounded-2xl font-bold flex items-center gap-1 disabled:opacity-50">
                <Plus className="w-4 h-4" /> Ver
              </button>
            </div>
            {goalError && <p className="text-sm text-red-500">{goalError}</p>}
          </form>
          {goals.length === 0 ? (
            <p className="text-sm text-textGray">Henüz hedef yok.</p>
          ) : (
            <ul className="space-y-2">
              {goals.map((g) => (
                <li key={g.id} className="flex items-center gap-3 text-sm">
                  <span className={`w-6 h-6 rounded-full flex-shrink-0 flex items-center justify-center border-2 ${g.isCompleted ? "bg-green-500 border-green-500 text-white" : "border-gray-300"}`}>
                    {g.isCompleted && <Check className="w-4 h-4" />}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className={g.isCompleted ? "line-through text-textGray" : ""}>{g.title}</p>
                    <p className="text-[11px] text-textGray">
                      {g.assignedBy ? `${ROLE_LABELS[g.assignedBy.role]}: ${g.assignedBy.fullName}` : "Kendi hedefi"}
                      {g.dueDate && ` · ${new Date(g.dueDate).toLocaleDateString("tr-TR", { day: "numeric", month: "long" })}`}
                    </p>
                  </div>
                  {g.assignedById && g.assignedById === myId && (
                    <button onClick={() => deleteGoal(g.id)} aria-label="Hedefi sil" className="p-1 text-gray-300 hover:text-red-500">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Son koçluk raporu */}
        <div className="bg-white rounded-3xl shadow-sm overflow-hidden">
          <button onClick={() => setShowReport((v) => !v)} disabled={!latestReport} className="w-full p-5 flex items-center justify-between text-left">
            <div>
              <p className="font-semibold text-sm flex items-center gap-2">
                <ClipboardList className="w-4 h-4 text-yellow-600" /> Son yapay zekâ koçluk raporu
              </p>
              <p className="text-xs text-textGray mt-1">
                {latestReport ? new Date(latestReport.createdAt).toLocaleDateString("tr-TR", { day: "numeric", month: "long" }) : "Öğrenci henüz rapor oluşturmadı."}
              </p>
            </div>
            {latestReport && <ChevronDown className={`w-5 h-5 text-textGray transition-transform ${showReport ? "rotate-180" : ""}`} />}
          </button>
          {showReport && latestReport && (
            <div
              className="px-5 pb-5 text-sm leading-relaxed space-y-2 [&_h3]:font-bold [&_h3]:mt-3 [&_ul]:list-disc [&_ul]:pl-5"
              dangerouslySetInnerHTML={safeHtml(latestReport.content)}
            />
          )}
        </div>
      </div>
    </div>
  );
}

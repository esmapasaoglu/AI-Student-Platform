import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { UserPlus, Flame, Clock, BookOpen, Flag, ChevronRight, Users } from "lucide-react";
import api, { errorMessage } from "../services/api";
import BottomNav from "../components/BottomNav";
import { EXAM_LABELS, formatMinutes, type ExamType } from "../lib/constants";
import { getRole } from "../lib/auth";

interface StudentRow {
  id: string;
  fullName: string;
  targetExam: ExamType | null;
  dailyGoalMinutes: number;
  todayMinutes: number;
  weekMinutes: number;
  streak: number;
  lastExam: { examName: string; examType: ExamType; totalNet: number } | null;
  mistakesThisWeek: number;
  openGoals: number;
}

export default function Panel() {
  const navigate = useNavigate();
  const isTeacher = getRole() === "TEACHER";
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [code, setCode] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [name] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "{}").fullName?.split(" ")[0] || "";
    } catch {
      return "";
    }
  });

  const load = () =>
    api
      .get("/panel/students", { params: { tzOffset: new Date().getTimezoneOffset() } })
      .then((res) => setStudents(res.data.data))
      .finally(() => setIsLoading(false));

  useEffect(() => {
    load();
  }, []);

  const addStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    try {
      const res = await api.post("/panel/students", { code });
      setMessage({ ok: true, text: res.data.message });
      setCode("");
      load();
    } catch (err) {
      setMessage({ ok: false, text: errorMessage(err, "Öğrenci eklenemedi.") });
    }
  };

  // Öğretmen için sınıf özeti
  const avgWeek = students.length ? Math.round(students.reduce((t, s) => t + s.weekMinutes, 0) / students.length) : 0;
  const withExam = students.filter((s) => s.lastExam);
  const avgNet = withExam.length ? Math.round((withExam.reduce((t, s) => t + s.lastExam!.totalNet, 0) / withExam.length) * 100) / 100 : null;
  const studiedToday = students.filter((s) => s.todayMinutes > 0).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fdfbfb] to-[#f4efff] pb-32 font-sans text-textDark">
      <div className="px-6 pt-10 pb-6 rounded-b-4xl bg-white/40 shadow-sm backdrop-blur-md">
        <h1 className="text-2xl font-semibold mb-1">
          {isTeacher ? "👩‍🏫" : "👪"} Merhaba{name && `, ${name}`}
        </h1>
        <p className="text-sm text-textGray">
          {isTeacher ? "Öğrencilerinin gelişimini buradan takip edebilirsin." : "Çocuğunun çalışmalarını buradan takip edebilirsin."}
        </p>

        {isTeacher && students.length > 0 && (
          <div className="grid grid-cols-3 gap-2 mt-5">
            <div className="bg-white rounded-2xl p-3 shadow-sm">
              <p className="text-[10px] text-textGray">Bugün çalışan</p>
              <p className="text-lg font-bold">
                {studiedToday}/{students.length}
              </p>
            </div>
            <div className="bg-white rounded-2xl p-3 shadow-sm">
              <p className="text-[10px] text-textGray">Haftalık ort.</p>
              <p className="text-lg font-bold">{formatMinutes(avgWeek)}</p>
            </div>
            <div className="bg-white rounded-2xl p-3 shadow-sm">
              <p className="text-[10px] text-textGray">Son net ort.</p>
              <p className="text-lg font-bold">{avgNet ?? "-"}</p>
            </div>
          </div>
        )}
      </div>

      <div className="px-6 mt-6 space-y-4">
        {/* Bağlantı koduyla öğrenci ekle */}
        <form onSubmit={addStudent} className="bg-white rounded-3xl p-5 shadow-sm">
          <p className="font-semibold text-sm flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-primary" /> Öğrenci ekle
          </p>
          <p className="text-xs text-textGray mt-1">Öğrencinin Profil sayfasındaki 6 haneli bağlantı kodunu gir.</p>
          <div className="flex gap-2 mt-3">
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6))}
              placeholder="Örn: K7M2QX"
              aria-label="Bağlantı kodu"
              className="flex-1 px-4 py-3 rounded-2xl bg-gray-50 border border-transparent focus:border-primary focus:bg-white outline-none text-sm tracking-[0.3em] font-semibold uppercase placeholder:tracking-normal placeholder:font-normal placeholder:normal-case"
            />
            <button type="submit" disabled={code.length !== 6} className="px-5 bg-primary text-white rounded-2xl font-bold disabled:opacity-50">
              Ekle
            </button>
          </div>
          {message && <p className={`text-sm mt-2 ${message.ok ? "text-green-600" : "text-red-500"}`}>{message.text}</p>}
        </form>

        {/* Öğrenci kartları */}
        {isLoading ? (
          <p className="text-center text-textGray py-6 animate-pulse">Öğrenciler yükleniyor... ⏳</p>
        ) : students.length === 0 ? (
          <div className="text-center py-10 text-textGray">
            <Users className="w-10 h-10 mx-auto text-purple-300 mb-3" />
            <p className="font-semibold text-textDark">Henüz öğrenci eklemedin</p>
            <p className="text-sm mt-1">Bağlantı koduyla eklediğin öğrenciler burada görünecek.</p>
          </div>
        ) : (
          students.map((s) => {
            const progress = Math.min(100, Math.round((s.todayMinutes / s.dailyGoalMinutes) * 100));
            return (
              <button
                key={s.id}
                onClick={() => navigate(`/panel/students/${s.id}`)}
                className="w-full bg-white rounded-3xl p-5 shadow-soft text-left hover:scale-[1.02] transition-transform"
              >
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-primary to-purple-500 text-white font-bold flex items-center justify-center">
                    {s.fullName[0]?.toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">{s.fullName}</p>
                    <p className="text-xs text-textGray">
                      {s.targetExam ? `${EXAM_LABELS[s.targetExam]} hazırlık` : "Öğrenci"}
                      {s.lastExam && ` · son net ${s.lastExam.totalNet}`}
                    </p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-300" />
                </div>

                <div className="mt-4">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-textGray">Bugün {formatMinutes(s.todayMinutes)}</span>
                    <span className="text-textGray">hedef {formatMinutes(s.dailyGoalMinutes)}</span>
                  </div>
                  <div className="w-full bg-purple-100 rounded-full h-2">
                    <div className="bg-primary h-2 rounded-full" style={{ width: `${progress}%` }} />
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2 mt-4 text-center">
                  <div>
                    <Flame className={`w-4 h-4 mx-auto ${s.streak ? "text-orange-500" : "text-gray-300"}`} />
                    <p className="text-sm font-bold mt-1">{s.streak}</p>
                    <p className="text-[10px] text-textGray">gün seri</p>
                  </div>
                  <div>
                    <Clock className="w-4 h-4 mx-auto text-purple-500" />
                    <p className="text-sm font-bold mt-1">{formatMinutes(s.weekMinutes)}</p>
                    <p className="text-[10px] text-textGray">bu hafta</p>
                  </div>
                  <div>
                    <BookOpen className="w-4 h-4 mx-auto text-rose-500" />
                    <p className="text-sm font-bold mt-1">{s.mistakesThisWeek}</p>
                    <p className="text-[10px] text-textGray">yeni hata</p>
                  </div>
                  <div>
                    <Flag className="w-4 h-4 mx-auto text-green-500" />
                    <p className="text-sm font-bold mt-1">{s.openGoals}</p>
                    <p className="text-[10px] text-textGray">açık hedef</p>
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>

      <BottomNav />
    </div>
  );
}

// src/pages/Dashboard.tsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Flag, Timer, ClipboardList, BarChart2, Sparkles, Clock, Flame, BookOpen, CalendarDays } from "lucide-react";
import api from "../services/api";
import BottomNav from "../components/BottomNav";
import { EXAM_LABELS, formatMinutes, type ExamType } from "../lib/constants";

interface Profile {
  fullName: string;
  dailyGoalMinutes: number;
  targetExam: ExamType | null;
  targetExamDate: string | null;
}

// Saate göre selamlama
const greeting = () => {
  const h = new Date().getHours();
  if (h < 6) return "İyi geceler";
  if (h < 12) return "Günaydın";
  if (h < 18) return "İyi günler";
  return "İyi akşamlar";
};

export default function Dashboard() {
  const navigate = useNavigate();
  // İlk açılışta localStorage'daki isimle hızlıca göster, sonra güncel veriyi çek
  const [profile, setProfile] = useState<Profile | null>(() => {
    try {
      const cached = JSON.parse(localStorage.getItem("user") || "null");
      return cached ? { fullName: cached.fullName, dailyGoalMinutes: 120, targetExam: null, targetExamDate: null } : null;
    } catch {
      return null; // bozuk veri: yok say
    }
  });
  const [todayMinutes, setTodayMinutes] = useState(0);
  const [streak, setStreak] = useState(0);
  const [now] = useState(() => Date.now());

  useEffect(() => {
    api.get("/users/me").then((res) => setProfile(res.data.user)).catch(() => {});
    api
      .get("/study/summary", { params: { tzOffset: new Date().getTimezoneOffset() } })
      .then((res) => {
        setTodayMinutes(res.data.todayMinutes);
        setStreak(res.data.streak);
      })
      .catch(() => {});
  }, []);

  const firstName = profile?.fullName?.split(" ")[0] || "";
  const goal = profile?.dailyGoalMinutes || 120;
  const progress = Math.min(100, Math.round((todayMinutes / goal) * 100));
  const daysLeft = profile?.targetExamDate
    ? Math.ceil((new Date(profile.targetExamDate).getTime() - now) / 86400000)
    : null;

  // MENÜ KARTLARI
  const menuItems = [
    { title: "Sınav Sayacı", icon: <Clock className="text-purple-500 w-6 h-6" />, bgColor: "bg-purple-100", path: "/exam-timer" },
    { title: "Hata Defterim", icon: <BookOpen className="text-rose-500 w-6 h-6" />, bgColor: "bg-rose-100", path: "/mistake-book" },
    { title: "Hedefler", icon: <Flag className="text-green-500 w-6 h-6" />, bgColor: "bg-green-100", path: "/goals" },
    { title: "Kronometre", icon: <Timer className="text-orange-500 w-6 h-6" />, bgColor: "bg-orange-100", path: "/stopwatch" },
    { title: "Haftalık Rapor", icon: <ClipboardList className="text-yellow-600 w-6 h-6" />, bgColor: "bg-yellow-100", path: "/report" },
    { title: "İstatistik", icon: <BarChart2 className="text-blue-500 w-6 h-6" />, bgColor: "bg-blue-100", path: "/stats" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fdfbfb] to-[#f4efff] pb-32 font-sans text-textDark">
      {/* 1. ÜST BÖLÜM */}
      <div className="px-6 pt-10 pb-6 rounded-b-4xl bg-white/40 shadow-sm backdrop-blur-md">
        <h1 className="text-2xl font-semibold mb-1 flex items-center gap-2">
          👋 {greeting()}{firstName && `, ${firstName}`}
        </h1>
        <p className="text-sm text-textGray mb-4">
          Bugün {formatMinutes(todayMinutes)} çalıştın
          <br />
          {progress >= 100 ? "Günlük hedefini tamamladın! 🎉" : `Günlük hedefine %${progress} yaklaştın (${formatMinutes(goal)})`}
        </p>

        {/* İlerleme Çubuğu */}
        <div className="w-full bg-purple-100 rounded-full h-3 mb-4">
          <div className="bg-primary h-3 rounded-full transition-all duration-700" style={{ width: `${progress}%` }}></div>
        </div>

        <div className="flex gap-3">
          {/* Seri Kartı */}
          <button
            onClick={() => navigate("/stopwatch")}
            className="flex-1 flex items-center justify-between bg-white p-4 rounded-2xl shadow-sm border border-gray-100 text-left"
          >
            <div className="flex items-center gap-2 font-medium text-sm">
              <Flame className={`w-5 h-5 ${streak > 0 ? "text-orange-500" : "text-gray-300"}`} />
              <span>{streak > 0 ? `${streak} gün üst üste çalıştın` : "Bugün seriyi başlat!"}</span>
            </div>
            <span className="text-gray-400">›</span>
          </button>

          {/* Sınava kalan gün */}
          {daysLeft !== null && daysLeft >= 0 && (
            <button
              onClick={() => navigate("/exam-timer")}
              className="flex flex-col items-center justify-center bg-white px-4 rounded-2xl shadow-sm border border-gray-100"
            >
              <span className="text-lg font-bold text-primary leading-none">{daysLeft}</span>
              <span className="text-[10px] text-textGray flex items-center gap-1 mt-1">
                <CalendarDays className="w-3 h-3" />
                {profile?.targetExam ? EXAM_LABELS[profile.targetExam] : "Sınav"}'ye gün
              </span>
            </button>
          )}
        </div>
      </div>

      {/* 2. ORTA BÖLÜM: Menü kartları */}
      <div className="px-6 mt-6 grid grid-cols-2 gap-4">
        {menuItems.map((item) => (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            className="bg-white p-4 rounded-3xl shadow-soft flex flex-col items-start gap-3 hover:scale-105 transition-transform active:scale-95 text-left w-full"
          >
            <div className={`p-3 rounded-2xl ${item.bgColor}`}>{item.icon}</div>
            <span className="font-medium text-sm text-textDark">{item.title}</span>
          </button>
        ))}
      </div>

      {/* 3. YÜZEN AI BUTONU */}
      <button
        onClick={() => navigate("/add-question")}
        aria-label="Yapay zekâ ile soru çöz"
        className="fixed bottom-28 right-6 w-16 h-16 flex-shrink-0 bg-gradient-to-r from-primary to-purple-500 rounded-full shadow-[0_10px_25px_rgba(155,135,245,0.4)] hover:scale-110 transition-all flex items-center justify-center z-50"
      >
        <Sparkles className="w-8 h-8 text-white" />
        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full border-2 border-white shadow-sm">
          AI
        </span>
      </button>

      {/* 4. ALT MENÜ */}
      <BottomNav />
    </div>
  );
}

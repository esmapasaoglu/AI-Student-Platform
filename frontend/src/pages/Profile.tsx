import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, Save, User as UserIcon } from "lucide-react";
import api, { errorMessage } from "../services/api";
import BottomNav from "../components/BottomNav";
import { EXAM_LABELS, formatMinutes, type ExamType } from "../lib/constants";

const ROLE_LABELS: Record<string, string> = { STUDENT: "Öğrenci", TEACHER: "Öğretmen", PARENT: "Veli" };

export default function Profile() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("STUDENT");
  const [targetExam, setTargetExam] = useState<ExamType | "">("");
  const [dailyGoal, setDailyGoal] = useState(120);
  const [memberSince, setMemberSince] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    api.get("/users/me").then((res) => {
      const u = res.data.user;
      setFullName(u.fullName);
      setEmail(u.email);
      setRole(u.role);
      setTargetExam(u.targetExam || "");
      setDailyGoal(u.dailyGoalMinutes);
      setMemberSince(u.createdAt);
    });
  }, []);

  const save = async () => {
    setMessage("");
    try {
      const res = await api.patch("/users/me", { fullName, targetExam: targetExam || null, dailyGoalMinutes: dailyGoal });
      // Ana sayfadaki isim de güncellensin
      const cached = JSON.parse(localStorage.getItem("user") || "{}");
      localStorage.setItem("user", JSON.stringify({ ...cached, fullName: res.data.user.fullName }));
      setMessage("✅ Kaydedildi");
    } catch (err) {
      setMessage(errorMessage(err, "Kaydedilemedi."));
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("stopwatch");
    navigate("/login");
  };

  const inputClass = "mt-1 w-full px-4 py-3 rounded-2xl bg-gray-50 border border-transparent focus:border-primary focus:bg-white outline-none text-sm";

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fdfbfb] to-[#f4efff] font-sans text-textDark pb-32">
      <div className="px-6 pt-10 pb-8 text-center">
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-purple-500 text-white text-3xl font-bold flex items-center justify-center mx-auto shadow-soft">
          {fullName ? fullName[0].toUpperCase() : <UserIcon className="w-9 h-9" />}
        </div>
        <h1 className="text-xl font-bold mt-3">{fullName}</h1>
        <p className="text-sm text-textGray">
          {ROLE_LABELS[role] || role}
          {memberSince && ` · ${new Date(memberSince).toLocaleDateString("tr-TR", { month: "long", year: "numeric" })} itibarıyla üye`}
        </p>
      </div>

      <div className="px-6 space-y-5">
        <div className="bg-white rounded-3xl p-5 shadow-sm space-y-4">
          <label className="block text-sm font-medium">
            Ad Soyad
            <input value={fullName} onChange={(e) => setFullName(e.target.value)} className={inputClass} />
          </label>
          <label className="block text-sm font-medium">
            E-posta
            <input value={email} disabled className={`${inputClass} text-textGray`} />
          </label>
          <label className="block text-sm font-medium">
            Hazırlandığım sınav
            <select value={targetExam} onChange={(e) => setTargetExam(e.target.value as ExamType | "")} className={inputClass}>
              <option value="">Seçilmedi</option>
              {(Object.keys(EXAM_LABELS) as ExamType[]).map((t) => (
                <option key={t} value={t}>
                  {EXAM_LABELS[t]}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-medium">
            Günlük çalışma hedefi: <span className="text-primary font-bold">{formatMinutes(dailyGoal)}</span>
            <input
              type="range"
              min={30}
              max={600}
              step={15}
              value={dailyGoal}
              onChange={(e) => setDailyGoal(Number(e.target.value))}
              className="mt-3 w-full accent-[#9b87f5]"
            />
          </label>
          <button onClick={save} className="w-full py-3 bg-primary text-white rounded-2xl font-bold flex items-center justify-center gap-2">
            <Save className="w-5 h-5" /> Kaydet
          </button>
          {message && <p className="text-sm text-center text-textGray">{message}</p>}
        </div>

        <button onClick={logout} className="w-full py-3 bg-white text-red-500 rounded-2xl font-semibold shadow-sm flex items-center justify-center gap-2 hover:bg-red-50">
          <LogOut className="w-5 h-5" /> Çıkış Yap
        </button>
      </div>

      <BottomNav />
    </div>
  );
}

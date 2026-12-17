import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, Save, User as UserIcon, Link2, Copy, RefreshCw, X } from "lucide-react";
import api, { errorMessage } from "../services/api";
import BottomNav from "../components/BottomNav";
import { EXAM_LABELS, formatMinutes, type ExamType } from "../lib/constants";

import { ROLE_LABELS, getRole, type Role } from "../lib/auth";

interface Observer {
  id: string;
  fullName: string;
  role: Role;
}

export default function Profile() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("STUDENT");
  const [targetExam, setTargetExam] = useState<ExamType | "">("");
  const [dailyGoal, setDailyGoal] = useState(120);
  const [memberSince, setMemberSince] = useState("");
  const [message, setMessage] = useState("");
  const [isStudent] = useState(() => getRole() === "STUDENT");
  const [inviteCode, setInviteCode] = useState("");
  const [observers, setObservers] = useState<Observer[]>([]);
  const [copied, setCopied] = useState(false);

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
    // Öğrenci: veli/öğretmen bağlantı kodu ve bağlı kişiler
    if (getRole() === "STUDENT") {
      api.get("/links/code").then((res) => setInviteCode(res.data.code));
      api.get("/links/observers").then((res) => setObservers(res.data.data));
    }
  }, []);

  const copyCode = async () => {
    await navigator.clipboard?.writeText(inviteCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const regenerate = async () => {
    if (!confirm("Yeni kod üretilsin mi? Eski kod artık çalışmaz (mevcut bağlantılar silinmez).")) return;
    const res = await api.post("/links/code");
    setInviteCode(res.data.code);
  };

  const removeObserver = async (o: Observer) => {
    if (!confirm(`${o.fullName} artık seni takip edemeyecek. Emin misin?`)) return;
    await api.delete(`/links/observers/${o.id}`);
    setObservers((list) => list.filter((x) => x.id !== o.id));
  };

  const save = async () => {
    setMessage("");
    try {
      const res = await api.patch(
        "/users/me",
        isStudent ? { fullName, targetExam: targetExam || null, dailyGoalMinutes: dailyGoal } : { fullName }
      );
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
          {ROLE_LABELS[role as Role] || role}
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
          {isStudent && (
            <>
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
            </>
          )}
          <button onClick={save} className="w-full py-3 bg-primary text-white rounded-2xl font-bold flex items-center justify-center gap-2">
            <Save className="w-5 h-5" /> Kaydet
          </button>
          {message && <p className="text-sm text-center text-textGray">{message}</p>}
        </div>

        {isStudent && (
          <div className="bg-white rounded-3xl p-5 shadow-sm">
            <p className="font-semibold text-sm flex items-center gap-2">
              <Link2 className="w-5 h-5 text-primary" /> Veli ve öğretmen bağlantısı
            </p>
            <p className="text-xs text-textGray mt-1">Bu kodu velinle veya öğretmeninle paylaş; çalışmalarını ve denemelerini takip edebilsinler.</p>
            <div className="flex items-center gap-2 mt-4">
              <div className="flex-1 bg-purple-50 rounded-2xl py-3 text-center text-2xl font-bold tracking-[0.35em] text-primary" data-testid="invite-code">
                {inviteCode || "······"}
              </div>
              <button onClick={copyCode} aria-label="Kodu kopyala" className="p-3 rounded-2xl bg-gray-50 hover:bg-purple-50">
                <Copy className="w-5 h-5" />
              </button>
              <button onClick={regenerate} aria-label="Yeni kod üret" className="p-3 rounded-2xl bg-gray-50 hover:bg-purple-50">
                <RefreshCw className="w-5 h-5" />
              </button>
            </div>
            {copied && <p className="text-xs text-green-600 mt-2 text-center">Kopyalandı!</p>}

            {observers.length > 0 && (
              <ul className="mt-4 divide-y divide-gray-100">
                {observers.map((o) => (
                  <li key={o.id} className="py-2 flex items-center justify-between text-sm">
                    <span>
                      {o.role === "PARENT" ? "👪" : "👩‍🏫"} {o.fullName} <span className="text-textGray text-xs">· {ROLE_LABELS[o.role]}</span>
                    </span>
                    <button onClick={() => removeObserver(o)} aria-label={`${o.fullName} bağlantısını kaldır`} className="p-1 text-gray-300 hover:text-red-500">
                      <X className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <button onClick={logout} className="w-full py-3 bg-white text-red-500 rounded-2xl font-semibold shadow-sm flex items-center justify-center gap-2 hover:bg-red-50">
          <LogOut className="w-5 h-5" /> Çıkış Yap
        </button>
      </div>

      <BottomNav />
    </div>
  );
}

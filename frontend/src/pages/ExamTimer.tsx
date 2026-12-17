import { useEffect, useState } from "react";
import { Clock, CalendarDays, Save } from "lucide-react";
import api, { errorMessage } from "../services/api";
import PageHeader from "../components/PageHeader";
import { EXAM_LABELS, type ExamType } from "../lib/constants";

const pad = (n: number) => String(n).padStart(2, "0");

// Tarihi <input type="datetime-local"> formatına çevirir (yerel saat)
const toLocalInput = (iso: string) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export default function ExamTimer() {
  const [targetExam, setTargetExam] = useState<ExamType>("TYT");
  const [targetDate, setTargetDate] = useState<string | null>(null);
  const [inputDate, setInputDate] = useState("");
  const [now, setNow] = useState(() => Date.now());
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    api
      .get("/users/me")
      .then((res) => {
        const u = res.data.user;
        if (u.targetExam) setTargetExam(u.targetExam);
        if (u.targetExamDate) {
          setTargetDate(u.targetExamDate);
          setInputDate(toLocalInput(u.targetExamDate));
        } else {
          setIsEditing(true);
        }
      })
      .finally(() => setIsLoading(false));
  }, []);

  // Her saniye geri sayımı güncelle
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const save = async () => {
    if (!inputDate) return setMessage("Lütfen sınav tarihini seç.");
    try {
      const iso = new Date(inputDate).toISOString();
      await api.patch("/users/me", { targetExam, targetExamDate: iso });
      setTargetDate(iso);
      setIsEditing(false);
      setMessage("");
    } catch (err) {
      setMessage(errorMessage(err, "Kaydedilemedi."));
    }
  };

  const diff = targetDate ? new Date(targetDate).getTime() - now : 0;
  const parts = [
    { label: "Gün", value: Math.floor(diff / 86400000) },
    { label: "Saat", value: Math.floor((diff / 3600000) % 24) },
    { label: "Dakika", value: Math.floor((diff / 60000) % 60) },
    { label: "Saniye", value: Math.floor((diff / 1000) % 60) },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fdfbfb] to-[#f4efff] font-sans text-textDark pb-10">
      <PageHeader title="Sınav Sayacı" icon={<Clock className="w-6 h-6 text-purple-500" />} />

      <div className="px-6 mt-6 space-y-6">
        {isLoading ? (
          <p className="text-center text-textGray py-8 animate-pulse">Yükleniyor... ⏳</p>
        ) : (
          <>
            {targetDate && !isEditing && (
              <div className="bg-gradient-to-br from-primary to-purple-500 rounded-4xl p-6 text-white shadow-soft">
                <p className="text-sm opacity-90 font-medium">{EXAM_LABELS[targetExam]} sınavına kalan süre</p>
                {diff > 0 ? (
                  <div className="grid grid-cols-4 gap-2 mt-4">
                    {parts.map((p) => (
                      <div key={p.label} className="bg-white/20 rounded-2xl py-3 text-center backdrop-blur-sm">
                        <div className="text-3xl font-bold tabular-nums">{p.value}</div>
                        <div className="text-[11px] opacity-90 mt-1">{p.label}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-2xl font-bold mt-4">Sınav günü geldi! Başarılar 🍀</p>
                )}
                <p className="text-xs opacity-90 mt-4 flex items-center gap-1">
                  <CalendarDays className="w-4 h-4" />
                  {new Date(targetDate).toLocaleString("tr-TR", { dateStyle: "full", timeStyle: "short" })}
                </p>
              </div>
            )}

            {diff > 0 && !isEditing && (
              <div className="bg-white rounded-3xl p-5 shadow-sm">
                <p className="text-sm text-textGray">Toplam</p>
                <p className="text-lg font-semibold">
                  {Math.floor(parts[0].value / 7)} hafta {parts[0].value % 7} gün kaldı. Her gün bir adım daha! 💪
                </p>
              </div>
            )}

            {isEditing ? (
              <div className="bg-white rounded-3xl p-6 shadow-sm space-y-4">
                <h2 className="font-bold text-lg">Hangi sınava hazırlanıyorsun?</h2>
                <div className="grid grid-cols-2 gap-2">
                  {(Object.keys(EXAM_LABELS) as ExamType[]).map((t) => (
                    <button
                      key={t}
                      onClick={() => setTargetExam(t)}
                      className={`py-3 rounded-2xl font-semibold text-sm transition-colors ${
                        targetExam === t ? "bg-primary text-white" : "bg-gray-50 text-textDark hover:bg-purple-50"
                      }`}
                    >
                      {EXAM_LABELS[t]}
                    </button>
                  ))}
                </div>
                <label className="block text-sm font-medium">
                  Sınav tarihi ve saati
                  <input
                    type="datetime-local"
                    value={inputDate}
                    onChange={(e) => setInputDate(e.target.value)}
                    className="mt-2 w-full px-4 py-3 rounded-2xl bg-gray-50 border border-transparent focus:border-primary focus:bg-white outline-none"
                  />
                </label>
                <p className="text-xs text-textGray">Resmî sınav tarihini ÖSYM / MEB takviminden kontrol edebilirsin.</p>
                {message && <p className="text-sm text-red-500">{message}</p>}
                <button onClick={save} className="w-full py-3 bg-primary text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:opacity-90">
                  <Save className="w-5 h-5" /> Kaydet
                </button>
              </div>
            ) : (
              <button onClick={() => setIsEditing(true)} className="w-full py-3 bg-white text-primary rounded-2xl font-semibold shadow-sm hover:bg-purple-50">
                Sınavı veya tarihi değiştir
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

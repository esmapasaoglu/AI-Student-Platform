import { useEffect, useState } from "react";
import { Timer, Play, Pause, Square, RotateCcw, Trash2, Flame } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import api, { errorMessage } from "../services/api";
import PageHeader from "../components/PageHeader";
import { STUDY_SUBJECTS, formatMinutes } from "../lib/constants";

// Kronometre durumu localStorage'da tutulur: sayfadan çıkınca veya yenileyince süre kaybolmaz
const STORAGE_KEY = "stopwatch";
interface WatchState {
  subject: string;
  accumulatedMs: number; // duraklatılana kadar biriken süre
  runningSince: number | null; // çalışıyorsa başlangıç zamanı
  firstStartedAt: number | null;
}
const emptyState: WatchState = { subject: STUDY_SUBJECTS[0], accumulatedMs: 0, runningSince: null, firstStartedAt: null };

const loadState = (): WatchState => {
  try {
    return { ...emptyState, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") };
  } catch {
    return emptyState;
  }
};

interface Summary {
  todayMinutes: number;
  streak: number;
  last7Days: { date: string; minutes: number }[];
  todaySessions: { id: string; subject: string; durationSeconds: number; startedAt: string }[];
}

const pad = (n: number) => String(n).padStart(2, "0");
const DAY_NAMES = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];

export default function Stopwatch() {
  const [state, setState] = useState<WatchState>(loadState);
  const [now, setNow] = useState(() => Date.now());
  const [summary, setSummary] = useState<Summary | null>(null);
  const [message, setMessage] = useState("");

  const elapsedMs = state.accumulatedMs + (state.runningSince ? now - state.runningSince : 0);
  const totalSec = Math.floor(elapsedMs / 1000);

  useEffect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(state)), [state]);

  useEffect(() => {
    if (!state.runningSince) return;
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [state.runningSince]);

  const loadSummary = () =>
    api
      .get("/study/summary", { params: { tzOffset: new Date().getTimezoneOffset() } })
      .then((res) => setSummary(res.data))
      .catch(() => {});

  useEffect(() => {
    loadSummary();
  }, []);

  const start = () => {
    const t = Date.now();
    setNow(t);
    setState((s) => ({ ...s, runningSince: t, firstStartedAt: s.firstStartedAt ?? t }));
    setMessage("");
  };
  const pause = () =>
    setState((s) => ({ ...s, accumulatedMs: s.accumulatedMs + (s.runningSince ? Date.now() - s.runningSince : 0), runningSince: null }));
  const reset = () => {
    setState((s) => ({ ...emptyState, subject: s.subject }));
    setMessage("");
  };

  const finish = async () => {
    if (totalSec < 60) {
      setMessage("En az 1 dakika çalışınca kaydedebilirsin.");
      return;
    }
    try {
      await api.post("/study", {
        subject: state.subject,
        durationSeconds: totalSec,
        startedAt: new Date(state.firstStartedAt ?? Date.now() - elapsedMs).toISOString(),
      });
      reset();
      setMessage(`✅ ${formatMinutes(Math.round(totalSec / 60))} ${state.subject} çalışması kaydedildi!`);
      loadSummary();
    } catch (err) {
      setMessage(errorMessage(err, "Kaydedilemedi."));
    }
  };

  const removeSession = async (id: string) => {
    await api.delete(`/study/${id}`).catch(() => {});
    loadSummary();
  };

  const chartData = (summary?.last7Days || []).map((d) => ({
    day: DAY_NAMES[new Date(d.date + "T12:00:00").getDay()],
    dakika: d.minutes,
  }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fdfbfb] to-[#f4efff] font-sans text-textDark pb-10">
      <PageHeader title="Kronometre" icon={<Timer className="w-6 h-6 text-orange-500" />} />

      <div className="px-6 mt-6 space-y-5">
        {/* Saat */}
        <div className="bg-white rounded-4xl p-6 shadow-soft text-center">
          <select
            value={state.subject}
            onChange={(e) => setState((s) => ({ ...s, subject: e.target.value }))}
            disabled={elapsedMs > 0}
            aria-label="Ders"
            className="px-4 py-2 rounded-full bg-orange-50 text-orange-600 font-semibold text-sm outline-none disabled:opacity-80"
          >
            {STUDY_SUBJECTS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>

          <div className="text-6xl font-bold tabular-nums my-6 tracking-tight">
            {pad(Math.floor(totalSec / 3600))}:{pad(Math.floor((totalSec / 60) % 60))}:{pad(totalSec % 60)}
          </div>

          <div className="flex justify-center gap-3">
            {state.runningSince ? (
              <button onClick={pause} className="w-16 h-16 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center" aria-label="Duraklat">
                <Pause className="w-7 h-7" />
              </button>
            ) : (
              <button onClick={start} className="w-16 h-16 rounded-full bg-primary text-white flex items-center justify-center shadow-lg" aria-label="Başlat">
                <Play className="w-7 h-7 ml-1" />
              </button>
            )}
            {elapsedMs > 0 && (
              <>
                <button onClick={finish} className="w-16 h-16 rounded-full bg-green-500 text-white flex items-center justify-center" aria-label="Bitir ve kaydet">
                  <Square className="w-6 h-6" />
                </button>
                <button onClick={reset} className="w-16 h-16 rounded-full bg-gray-100 text-gray-500 flex items-center justify-center" aria-label="Sıfırla">
                  <RotateCcw className="w-6 h-6" />
                </button>
              </>
            )}
          </div>
          {message && <p className="text-sm mt-4 text-textGray">{message}</p>}
        </div>

        {/* Özet */}
        {summary && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white rounded-3xl p-4 shadow-sm">
                <p className="text-xs text-textGray">Bugün</p>
                <p className="text-xl font-bold">{formatMinutes(summary.todayMinutes)}</p>
              </div>
              <div className="bg-white rounded-3xl p-4 shadow-sm">
                <p className="text-xs text-textGray">Seri</p>
                <p className="text-xl font-bold flex items-center gap-1">
                  <Flame className="w-5 h-5 text-orange-500" /> {summary.streak} gün
                </p>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-5 shadow-sm">
              <p className="font-semibold text-sm mb-3">Son 7 gün (dakika)</p>
              <div className="h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={12} />
                    <YAxis hide />
                    <Tooltip cursor={{ fill: "#f4efff" }} />
                    <Bar dataKey="dakika" fill="#9b87f5" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {summary.todaySessions.length > 0 && (
              <div className="bg-white rounded-3xl p-5 shadow-sm">
                <p className="font-semibold text-sm mb-3">Bugünkü oturumlar</p>
                <ul className="divide-y divide-gray-100">
                  {summary.todaySessions.map((s) => (
                    <li key={s.id} className="py-2 flex items-center justify-between text-sm">
                      <span>
                        <span className="font-medium">{s.subject}</span>
                        <span className="text-textGray">
                          {" "}
                          · {new Date(s.startedAt).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </span>
                      <span className="flex items-center gap-2">
                        {formatMinutes(Math.round(s.durationSeconds / 60))}
                        <button onClick={() => removeSession(s.id)} aria-label="Oturumu sil" className="text-gray-300 hover:text-red-500">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

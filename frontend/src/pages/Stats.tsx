import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BarChart2, Plus, Trash2, TrendingUp, TrendingDown } from "lucide-react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import api from "../services/api";
import PageHeader from "../components/PageHeader";
import { EXAM_LABELS, formatMinutes, type ExamType } from "../lib/constants";

interface Exam {
  id: string;
  examName: string;
  examType: ExamType;
  examDate: string;
  totalNet: number;
  totalScore: number;
  subjects: { id: string; subjectName: string; correctCount: number; wrongCount: number; emptyCount: number; net: number }[];
}

export default function Stats() {
  const navigate = useNavigate();
  const [exams, setExams] = useState<Exam[]>([]);
  const [mistakes, setMistakes] = useState<{ topicTag: string | null; isResolved: boolean }[]>([]);
  const [weekMinutes, setWeekMinutes] = useState(0);
  const [type, setType] = useState<ExamType | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get("/exams"),
      api.get("/ai/mistake"),
      api.get("/study/summary", { params: { tzOffset: new Date().getTimezoneOffset() } }),
    ])
      .then(([e, m, s]) => {
        setExams(e.data);
        setMistakes(m.data.data);
        setWeekMinutes(s.data.weekMinutes);
        if (e.data[0]) setType(e.data[0].examType); // en son girilen sınav türü seçili gelsin
      })
      .finally(() => setIsLoading(false));
  }, []);

  // Seçilen türdeki denemeler, eskiden yeniye
  const filtered = useMemo(() => exams.filter((e) => e.examType === type).reverse(), [exams, type]);
  const types = [...new Set(exams.map((e) => e.examType))];

  const netTrend = filtered.map((e, i) => ({ name: `${i + 1}`, net: e.totalNet, title: e.examName }));
  const last = filtered[filtered.length - 1];
  const prev = filtered[filtered.length - 2];
  const change = last && prev ? Math.round((last.totalNet - prev.totalNet) * 100) / 100 : null;
  const average = filtered.length ? Math.round((filtered.reduce((t, e) => t + e.totalNet, 0) / filtered.length) * 100) / 100 : 0;

  // Ders bazında ortalama net
  const subjectAvg = useMemo(() => {
    const map = new Map<string, { total: number; count: number }>();
    filtered.forEach((e) =>
      e.subjects.forEach((s) => {
        const cur = map.get(s.subjectName) || { total: 0, count: 0 };
        map.set(s.subjectName, { total: cur.total + s.net, count: cur.count + 1 });
      })
    );
    return [...map.entries()].map(([ders, v]) => ({ ders, net: Math.round((v.total / v.count) * 100) / 100 }));
  }, [filtered]);

  // Hata defterinde en çok tekrar eden konular
  const topTopics = useMemo(() => {
    const map = new Map<string, number>();
    mistakes.forEach((m) => map.set(m.topicTag || "Genel", (map.get(m.topicTag || "Genel") || 0) + 1));
    return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  }, [mistakes]);

  const removeExam = async (id: string) => {
    if (!confirm("Bu denemeyi silmek istediğine emin misin?")) return;
    await api.delete(`/exams/${id}`);
    setExams((e) => e.filter((x) => x.id !== id));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fdfbfb] to-[#f4efff] font-sans text-textDark pb-10">
      <PageHeader
        title="İstatistik"
        icon={<BarChart2 className="w-6 h-6 text-blue-500" />}
        action={
          <button onClick={() => navigate("/exams/new")} className="px-4 py-2 bg-primary text-white rounded-full text-sm font-semibold flex items-center gap-1">
            <Plus className="w-4 h-4" /> Deneme
          </button>
        }
      />

      <div className="px-6 mt-6 space-y-5">
        {/* Özet kartları */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white rounded-3xl p-4 shadow-sm">
            <p className="text-[11px] text-textGray">Deneme</p>
            <p className="text-xl font-bold">{exams.length}</p>
          </div>
          <div className="bg-white rounded-3xl p-4 shadow-sm">
            <p className="text-[11px] text-textGray">Hata defteri</p>
            <p className="text-xl font-bold">{mistakes.length}</p>
          </div>
          <div className="bg-white rounded-3xl p-4 shadow-sm">
            <p className="text-[11px] text-textGray">Bu hafta</p>
            <p className="text-xl font-bold">{formatMinutes(weekMinutes)}</p>
          </div>
        </div>

        {isLoading ? (
          <p className="text-center text-textGray py-6 animate-pulse">İstatistiklerin hazırlanıyor... ⏳</p>
        ) : exams.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 shadow-sm text-center">
            <BarChart2 className="w-10 h-10 mx-auto text-blue-300 mb-3" />
            <p className="font-semibold">Henüz deneme eklemedin</p>
            <p className="text-sm text-textGray mt-1">Deneme sonuçlarını girdikçe net gelişimin burada grafiklerle görünecek.</p>
            <button onClick={() => navigate("/exams/new")} className="mt-5 px-6 py-3 bg-primary text-white rounded-2xl font-bold">
              İlk denemeni ekle
            </button>
          </div>
        ) : (
          <>
            {/* Sınav türü sekmeleri */}
            <div className="flex gap-2 overflow-x-auto">
              {types.map((t) => (
                <button
                  key={t}
                  onClick={() => setType(t)}
                  className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap ${type === t ? "bg-primary text-white" : "bg-white text-textDark"}`}
                >
                  {EXAM_LABELS[t]}
                </button>
              ))}
            </div>

            {/* Net gelişimi */}
            <div className="bg-white rounded-3xl p-5 shadow-sm">
              <div className="flex items-end justify-between mb-3">
                <div>
                  <p className="text-xs text-textGray">Son net · ortalama {average}</p>
                  <p className="text-2xl font-bold">{last?.totalNet ?? "-"}</p>
                </div>
                {change !== null && (
                  <span className={`flex items-center gap-1 text-sm font-semibold ${change >= 0 ? "text-green-600" : "text-red-500"}`}>
                    {change >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                    {change >= 0 ? "+" : ""}
                    {change}
                  </span>
                )}
              </div>
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={netTrend}>
                    <CartesianGrid stroke="#f3f4f6" vertical={false} />
                    <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={12} />
                    <YAxis width={30} tickLine={false} axisLine={false} fontSize={12} />
                    <Tooltip formatter={(v) => [v, "Net"]} labelFormatter={(_, p) => p?.[0]?.payload?.title ?? ""} />
                    <Line type="monotone" dataKey="net" stroke="#9b87f5" strokeWidth={3} dot={{ r: 4, fill: "#9b87f5" }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Ders bazında ortalama */}
            {subjectAvg.length > 0 && (
              <div className="bg-white rounded-3xl p-5 shadow-sm">
                <p className="font-semibold text-sm mb-3">Ders bazında ortalama net</p>
                <div style={{ height: Math.max(120, subjectAvg.length * 36) }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={subjectAvg} layout="vertical" margin={{ left: 10 }}>
                      <XAxis type="number" hide />
                      <YAxis type="category" dataKey="ders" width={110} tickLine={false} axisLine={false} fontSize={11} />
                      <Tooltip cursor={{ fill: "#f4efff" }} />
                      <Bar dataKey="net" fill="#60a5fa" radius={[0, 8, 8, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* Deneme listesi */}
            <div className="bg-white rounded-3xl p-5 shadow-sm">
              <p className="font-semibold text-sm mb-2">Denemelerim</p>
              <ul className="divide-y divide-gray-100">
                {[...filtered].reverse().map((e) => (
                  <li key={e.id} className="py-3 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{e.examName}</p>
                      <p className="text-xs text-textGray">
                        {new Date(e.examDate).toLocaleDateString("tr-TR")} · {e.totalNet} net
                        {e.totalScore > 0 && ` · ${e.totalScore} puan`}
                      </p>
                    </div>
                    <button onClick={() => removeExam(e.id)} aria-label="Denemeyi sil" className="p-2 text-gray-300 hover:text-red-500">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}

        {/* En çok hata yapılan konular */}
        {topTopics.length > 0 && (
          <div className="bg-white rounded-3xl p-5 shadow-sm">
            <p className="font-semibold text-sm mb-3">En çok zorlandığın konular</p>
            <ul className="space-y-2">
              {topTopics.map(([topic, count]) => (
                <li key={topic}>
                  <div className="flex justify-between text-sm mb-1">
                    <span>{topic}</span>
                    <span className="text-textGray">{count} soru</span>
                  </div>
                  <div className="w-full bg-rose-50 rounded-full h-2">
                    <div className="bg-rose-400 h-2 rounded-full" style={{ width: `${(count / topTopics[0][1]) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

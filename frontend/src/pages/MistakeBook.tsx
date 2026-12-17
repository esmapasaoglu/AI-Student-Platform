import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { BookOpen, Sparkles, X, CheckCircle2, Trash2, Circle } from "lucide-react";
import api from "../services/api";
import PageHeader from "../components/PageHeader";
import { safeHtml } from "../lib/sanitize";

interface Mistake {
  id: string;
  imageUrl: string;
  lessonName: string;
  topicTag: string | null;
  aiAnalysis: string | null;
  isResolved: boolean;
  createdAt: string;
}

type Filter = "all" | "open" | "learned";
const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "Tümü" },
  { key: "open", label: "Tekrar Edilecek" },
  { key: "learned", label: "Öğrendim" },
];

export default function MistakeBook() {
  const navigate = useNavigate();
  const [mistakes, setMistakes] = useState<Mistake[]>([]);
  const [isLoadingMistakes, setIsLoadingMistakes] = useState(true);
  const [filter, setFilter] = useState<Filter>("all");

  // TIKLANAN SORUYU HAFIZADA TUTACAK STATE
  const [selectedMistake, setSelectedMistake] = useState<Mistake | null>(null);

  useEffect(() => {
    const fetchMistakes = async () => {
      try {
        const response = await api.get("/ai/mistake");
        setMistakes(response.data.data);
      } catch (error) {
        console.error("Hatalar çekilemedi:", error);
      } finally {
        setIsLoadingMistakes(false);
      }
    };
    fetchMistakes();
  }, []);

  // "Öğrendim" işaretini aç / kapat
  const toggleResolved = async (mistake: Mistake) => {
    const updated = { ...mistake, isResolved: !mistake.isResolved };
    setMistakes((m) => m.map((x) => (x.id === mistake.id ? updated : x)));
    setSelectedMistake((s) => (s?.id === mistake.id ? updated : s));
    try {
      await api.patch(`/ai/mistake/${mistake.id}`, { isResolved: updated.isResolved });
    } catch {
      setMistakes((m) => m.map((x) => (x.id === mistake.id ? mistake : x)));
    }
  };

  const remove = async (mistake: Mistake) => {
    if (!confirm("Bu soruyu hata defterinden silmek istediğine emin misin?")) return;
    await api.delete(`/ai/mistake/${mistake.id}`);
    setMistakes((m) => m.filter((x) => x.id !== mistake.id));
    setSelectedMistake(null);
  };

  const visible = mistakes.filter((m) => (filter === "all" ? true : filter === "learned" ? m.isResolved : !m.isResolved));
  const learnedCount = mistakes.filter((m) => m.isResolved).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fdfbfb] to-[#f4efff] font-sans text-textDark pb-10 relative">
      <PageHeader title="Hata Defterim" icon={<BookOpen className="w-6 h-6 text-rose-500" />} />

      <div className="px-6 mt-6">
        {isLoadingMistakes ? (
          <div className="text-center text-textGray py-8 animate-pulse font-medium">Geçmiş soruların yükleniyor... ⏳</div>
        ) : mistakes.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 shadow-sm text-center border border-dashed border-gray-200 mt-10">
            <div className="bg-rose-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <BookOpen className="w-8 h-8 text-rose-400" />
            </div>
            <p className="text-textDark font-semibold text-lg">Defterin Henüz Boş</p>
            <p className="text-textGray text-sm mt-2">Çözemediğin soruları yapay zekaya sorarak hata defterini doldurmaya başla.</p>
            <button
              onClick={() => navigate("/add-question")}
              className="mt-6 px-6 py-3 bg-gradient-to-r from-primary to-purple-500 text-white rounded-2xl font-bold shadow-md hover:scale-105 transition-transform flex items-center justify-center gap-2 w-full"
            >
              <Sparkles className="w-5 h-5" />
              Soru Çözdür
            </button>
          </div>
        ) : (
          <>
            {/* İlerleme + filtre */}
            <div className="bg-white rounded-3xl p-4 shadow-sm mb-4">
              <div className="flex justify-between text-sm mb-2">
                <span className="font-semibold">Öğrenilen sorular</span>
                <span className="text-textGray">
                  {learnedCount} / {mistakes.length}
                </span>
              </div>
              <div className="w-full bg-rose-50 rounded-full h-2">
                <div className="bg-green-500 h-2 rounded-full transition-all" style={{ width: `${(learnedCount / mistakes.length) * 100}%` }} />
              </div>
            </div>
            <div className="flex gap-2 mb-4">
              {FILTERS.map((f) => (
                <button
                  key={f.key}
                  onClick={() => setFilter(f.key)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold ${filter === f.key ? "bg-primary text-white" : "bg-white text-textDark"}`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="space-y-4">
              {visible.length === 0 && <p className="text-center text-sm text-textGray py-6">Bu filtrede soru yok.</p>}
              {visible.map((mistake) => (
                <div
                  key={mistake.id}
                  onClick={() => setSelectedMistake(mistake)}
                  className={`bg-white rounded-3xl p-4 shadow-sm flex gap-4 items-center border border-gray-50 transition-all hover:shadow-md cursor-pointer active:scale-95 ${
                    mistake.isResolved ? "opacity-70" : ""
                  }`}
                >
                  <div className="w-24 h-24 bg-gray-50 rounded-2xl flex-shrink-0 overflow-hidden border border-gray-100">
                    <img src={mistake.imageUrl} alt="Soru" className="w-full h-full object-cover" />
                  </div>

                  <div className="flex-1 overflow-hidden">
                    <div className="flex flex-wrap gap-1">
                      {mistake.lessonName && mistake.lessonName !== "Belirleniyor..." && (
                        <span className="text-[10px] font-bold bg-purple-100 text-purple-600 px-3 py-1 rounded-full">{mistake.lessonName}</span>
                      )}
                      <span className="text-[10px] font-bold bg-rose-100 text-rose-600 px-3 py-1 rounded-full uppercase tracking-wider">
                        {mistake.topicTag}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-textDark mt-2 line-clamp-2 leading-tight">Yapay Zeka Çözümü</p>
                    <p className="text-xs text-textGray mt-2">{new Date(mistake.createdAt).toLocaleDateString("tr-TR")}</p>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation(); // kartın açılmasını engelle
                      toggleResolved(mistake);
                    }}
                    aria-label={mistake.isResolved ? "Öğrendim işaretini kaldır" : "Öğrendim olarak işaretle"}
                    className="p-1"
                  >
                    {mistake.isResolved ? <CheckCircle2 className="w-7 h-7 text-green-500" /> : <Circle className="w-7 h-7 text-gray-300" />}
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* SORU DETAYI (MODAL) */}
      {selectedMistake && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-lg rounded-[2rem] max-h-[85vh] flex flex-col shadow-2xl">
            <div className="flex justify-between items-center p-5 border-b border-gray-100">
              <h3 className="font-bold text-lg text-textDark flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                Çözüm Detayı
              </h3>
              <button onClick={() => setSelectedMistake(null)} className="p-2 bg-gray-100 rounded-full hover:bg-red-100 hover:text-red-500 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto">
              <div className="mb-6 rounded-2xl overflow-hidden border-2 border-gray-100">
                <img src={selectedMistake.imageUrl} alt="Orijinal Soru" className="w-full object-contain" />
              </div>

              <div className="mb-4">
                <span className="text-xs font-bold bg-rose-100 text-rose-600 px-3 py-1 rounded-full uppercase tracking-wider">
                  {selectedMistake.topicTag}
                </span>
              </div>

              <div className="prose prose-purple max-w-none text-textDark text-sm" dangerouslySetInnerHTML={safeHtml(selectedMistake.aiAnalysis || "")} />
            </div>

            <div className="p-4 border-t border-gray-100 flex gap-2">
              <button
                onClick={() => toggleResolved(selectedMistake)}
                className={`flex-1 py-3 rounded-2xl font-bold flex items-center justify-center gap-2 ${
                  selectedMistake.isResolved ? "bg-gray-100 text-textDark" : "bg-green-500 text-white"
                }`}
              >
                <CheckCircle2 className="w-5 h-5" />
                {selectedMistake.isResolved ? "Tekrar edilecek yap" : "Öğrendim"}
              </button>
              <button onClick={() => remove(selectedMistake)} aria-label="Soruyu sil" className="px-4 rounded-2xl bg-red-50 text-red-500">
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

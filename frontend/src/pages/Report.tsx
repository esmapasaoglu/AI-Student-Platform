import { useEffect, useState } from "react";
import { ClipboardList, Sparkles, ChevronDown } from "lucide-react";
import api, { errorMessage } from "../services/api";
import PageHeader from "../components/PageHeader";
import { safeHtml } from "../lib/sanitize";

interface ReportItem {
  id: string;
  title: string;
  content: string;
  createdAt: string;
}

export default function Report() {
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    api
      .get("/ai/reports")
      .then((res) => {
        setReports(res.data.data);
        if (res.data.data[0]) setOpenId(res.data.data[0].id); // en yeni rapor açık gelsin
      })
      .finally(() => setIsLoading(false));
  }, []);

  const generate = async () => {
    setIsGenerating(true);
    setMessage("");
    try {
      const res = await api.post("/ai/coach");
      if (res.data.report) {
        setReports((r) => [res.data.report, ...r]);
        setOpenId(res.data.report.id);
      } else {
        setMessage(res.data.message); // yeterli veri yoksa
      }
    } catch (err) {
      setMessage(errorMessage(err, "Rapor oluşturulamadı. Lütfen biraz sonra tekrar dene."));
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fdfbfb] to-[#f4efff] font-sans text-textDark pb-10">
      <PageHeader title="Haftalık Rapor" icon={<ClipboardList className="w-6 h-6 text-yellow-600" />} />

      <div className="px-6 mt-6 space-y-5">
        <div className="bg-white rounded-4xl p-6 shadow-soft">
          <p className="font-bold text-lg">Yapay zekâ koçun hazır 🧑‍🏫</p>
          <p className="text-sm text-textGray mt-1">
            Son 7 gündeki hataların, deneme netlerin ve çalışma sürelerin incelenip sana özel bir gelişim raporu hazırlanır.
          </p>
          <button
            onClick={generate}
            disabled={isGenerating}
            className="mt-5 w-full py-3 bg-gradient-to-r from-primary to-purple-500 text-white rounded-2xl font-bold flex items-center justify-center gap-2 disabled:opacity-70"
          >
            <Sparkles className={`w-5 h-5 ${isGenerating ? "animate-spin" : ""}`} />
            {isGenerating ? "Raporun hazırlanıyor..." : "Bu haftanın raporunu oluştur"}
          </button>
          {message && <p className="text-sm text-textGray mt-3 text-center">{message}</p>}
        </div>

        {isLoading ? (
          <p className="text-center text-textGray py-6 animate-pulse">Raporların yükleniyor... ⏳</p>
        ) : reports.length === 0 ? (
          <p className="text-center text-textGray text-sm py-6">Henüz raporun yok. İlk raporunu yukarıdan oluşturabilirsin.</p>
        ) : (
          <div className="space-y-3">
            {reports.map((r) => (
              <div key={r.id} className="bg-white rounded-3xl shadow-sm overflow-hidden">
                <button onClick={() => setOpenId(openId === r.id ? null : r.id)} className="w-full p-5 flex items-center justify-between text-left">
                  <div>
                    <p className="font-semibold text-sm">{r.title}</p>
                    <p className="text-xs text-textGray mt-1">
                      {new Date(r.createdAt).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })}
                    </p>
                  </div>
                  <ChevronDown className={`w-5 h-5 text-textGray transition-transform ${openId === r.id ? "rotate-180" : ""}`} />
                </button>
                {openId === r.id && (
                  <div
                    className="px-5 pb-5 text-sm leading-relaxed space-y-2 [&_h3]:font-bold [&_h3]:text-base [&_h3]:mt-4 [&_ul]:list-disc [&_ul]:pl-5 [&_strong]:text-textDark"
                    dangerouslySetInnerHTML={safeHtml(r.content)}
                  />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

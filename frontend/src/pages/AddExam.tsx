import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FilePlus2, Plus, Trash2 } from "lucide-react";
import api, { errorMessage } from "../services/api";
import PageHeader from "../components/PageHeader";
import { EXAM_LABELS, EXAM_SUBJECTS, calcNet, type ExamType } from "../lib/constants";

interface Row {
  name: string;
  questions: number;
  correct: string;
  wrong: string;
}

const rowsFor = (type: ExamType): Row[] => EXAM_SUBJECTS[type].map((s) => ({ ...s, correct: "", wrong: "" }));
const num = (v: string) => Math.max(0, Math.floor(Number(v) || 0));

export default function AddExam() {
  const navigate = useNavigate();
  const [examType, setExamType] = useState<ExamType>("TYT");
  const [examName, setExamName] = useState("");
  const [examDate, setExamDate] = useState(new Date().toISOString().slice(0, 10));
  const [score, setScore] = useState("");
  const [rows, setRows] = useState<Row[]>(rowsFor("TYT"));
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const changeType = (t: ExamType) => {
    setExamType(t);
    setRows(rowsFor(t));
  };

  const update = (i: number, field: keyof Row, value: string) =>
    setRows((r) => r.map((row, idx) => (idx === i ? { ...row, [field]: field === "questions" ? Number(value) || 0 : value } : row)));

  const computed = rows.map((r) => {
    const correct = num(r.correct);
    const wrong = num(r.wrong);
    return {
      ...r,
      correctCount: correct,
      wrongCount: wrong,
      emptyCount: Math.max(0, r.questions - correct - wrong),
      net: calcNet(examType, correct, wrong),
      invalid: correct + wrong > r.questions,
    };
  });
  const totalNet = Math.round(computed.reduce((t, r) => t + r.net, 0) * 100) / 100;

  const save = async () => {
    setError("");
    if (!examName.trim()) return setError("Deneme adını yaz.");
    if (computed.some((r) => r.invalid)) return setError("Doğru + yanlış sayısı soru sayısını geçemez.");
    if (computed.every((r) => r.correctCount + r.wrongCount === 0)) return setError("En az bir derste doğru/yanlış gir.");

    setIsSaving(true);
    try {
      await api.post("/exams", {
        examName: examName.trim(),
        examType,
        examDate,
        totalNet,
        totalScore: Number(score) || 0,
        subjects: computed
          .filter((r) => r.name.trim())
          .map((r) => ({
            subjectName: r.name.trim(),
            correctCount: r.correctCount,
            wrongCount: r.wrongCount,
            emptyCount: r.emptyCount,
            net: r.net,
          })),
      });
      navigate("/stats");
    } catch (err) {
      setError(errorMessage(err, "Deneme kaydedilemedi."));
    } finally {
      setIsSaving(false);
    }
  };

  const inputClass =
    "w-full px-3 py-2 rounded-xl bg-gray-50 border border-transparent focus:border-primary focus:bg-white outline-none text-sm [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none";

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fdfbfb] to-[#f4efff] font-sans text-textDark pb-10">
      <PageHeader title="Deneme Ekle" icon={<FilePlus2 className="w-6 h-6 text-blue-500" />} />

      <div className="px-6 mt-6 space-y-5">
        <div className="bg-white rounded-3xl p-5 shadow-sm space-y-3">
          <div className="grid grid-cols-4 gap-2">
            {(Object.keys(EXAM_LABELS) as ExamType[]).map((t) => (
              <button
                key={t}
                onClick={() => changeType(t)}
                className={`py-2 rounded-xl text-xs font-semibold ${examType === t ? "bg-primary text-white" : "bg-gray-50 hover:bg-purple-50"}`}
              >
                {t === "GENEL_DENEME" ? "Genel" : t}
              </button>
            ))}
          </div>
          <input value={examName} onChange={(e) => setExamName(e.target.value)} placeholder="Deneme adı (Örn: TYT Deneme 3)" className={inputClass} />
          <div className="grid grid-cols-2 gap-2">
            <input type="date" value={examDate} onChange={(e) => setExamDate(e.target.value)} aria-label="Deneme tarihi" className={inputClass} />
            <input type="number" min={0} value={score} onChange={(e) => setScore(e.target.value)} placeholder="Puan (isteğe bağlı)" className={inputClass} />
          </div>
        </div>

        <div className="bg-white rounded-3xl p-5 shadow-sm">
          <div className="grid grid-cols-[1fr_58px_58px_44px] gap-2 text-[11px] text-textGray font-semibold mb-2 px-1">
            <span>Ders</span>
            <span className="text-center">Doğru</span>
            <span className="text-center">Yanlış</span>
            <span className="text-center">Net</span>
          </div>
          <div className="space-y-2">
            {computed.map((r, i) => (
              <div key={i} className="grid grid-cols-[1fr_58px_58px_44px] gap-2 items-center">
                {examType === "GENEL_DENEME" ? (
                  <div className="flex gap-1">
                    <input value={r.name} onChange={(e) => update(i, "name", e.target.value)} placeholder="Ders" className={inputClass} />
                    <input
                      type="number"
                      value={r.questions}
                      onChange={(e) => update(i, "questions", e.target.value)}
                      aria-label="Soru sayısı"
                      className={`${inputClass} w-14 text-center`}
                    />
                  </div>
                ) : (
                  <span className="text-sm">
                    {r.name} <span className="text-textGray text-xs">({r.questions})</span>
                  </span>
                )}
                <input
                  type="number"
                  min={0}
                  inputMode="numeric"
                  value={r.correct}
                  onChange={(e) => update(i, "correct", e.target.value)}
                  aria-label={`${r.name} doğru`}
                  className={`${inputClass} text-center ${r.invalid ? "border-red-400" : ""}`}
                />
                <input
                  type="number"
                  min={0}
                  inputMode="numeric"
                  value={r.wrong}
                  onChange={(e) => update(i, "wrong", e.target.value)}
                  aria-label={`${r.name} yanlış`}
                  className={`${inputClass} text-center ${r.invalid ? "border-red-400" : ""}`}
                />
                <span className="text-sm font-semibold text-center">{r.net}</span>
              </div>
            ))}
          </div>

          {examType === "GENEL_DENEME" && (
            <div className="flex gap-2 mt-3">
              <button onClick={() => setRows((r) => [...r, { name: "", questions: 20, correct: "", wrong: "" }])} className="text-sm text-primary font-semibold flex items-center gap-1">
                <Plus className="w-4 h-4" /> Ders ekle
              </button>
              {rows.length > 1 && (
                <button onClick={() => setRows((r) => r.slice(0, -1))} className="text-sm text-gray-400 font-semibold flex items-center gap-1 ml-auto">
                  <Trash2 className="w-4 h-4" /> Son dersi sil
                </button>
              )}
            </div>
          )}

          <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
            <span className="text-sm text-textGray">Toplam net ({examType === "LGS" ? "3 yanlış 1 doğruyu götürür" : "4 yanlış 1 doğruyu götürür"})</span>
            <span className="text-2xl font-bold text-primary">{totalNet}</span>
          </div>
        </div>

        {error && <p className="text-sm text-red-500 text-center">{error}</p>}
        <button onClick={save} disabled={isSaving} className="w-full py-4 bg-primary text-white rounded-2xl font-bold shadow-lg disabled:opacity-70">
          {isSaving ? "Kaydediliyor..." : "Denemeyi Kaydet"}
        </button>
      </div>
    </div>
  );
}

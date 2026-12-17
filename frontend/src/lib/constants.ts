export type ExamType = "TYT" | "AYT" | "LGS" | "GENEL_DENEME";

export const EXAM_LABELS: Record<ExamType, string> = {
  TYT: "TYT",
  AYT: "AYT",
  LGS: "LGS",
  GENEL_DENEME: "Genel Deneme",
};

// Sınav türüne göre dersler ve soru sayıları
export const EXAM_SUBJECTS: Record<ExamType, { name: string; questions: number }[]> = {
  TYT: [
    { name: "Türkçe", questions: 40 },
    { name: "Sosyal Bilimler", questions: 20 },
    { name: "Temel Matematik", questions: 40 },
    { name: "Fen Bilimleri", questions: 20 },
  ],
  AYT: [
    { name: "Matematik", questions: 40 },
    { name: "Fizik", questions: 14 },
    { name: "Kimya", questions: 13 },
    { name: "Biyoloji", questions: 13 },
    { name: "Türk Dili ve Edebiyatı", questions: 24 },
    { name: "Tarih-1", questions: 10 },
    { name: "Coğrafya-1", questions: 6 },
  ],
  LGS: [
    { name: "Türkçe", questions: 20 },
    { name: "Matematik", questions: 20 },
    { name: "Fen Bilimleri", questions: 20 },
    { name: "T.C. İnkılap Tarihi", questions: 10 },
    { name: "Din Kültürü", questions: 10 },
    { name: "İngilizce", questions: 10 },
  ],
  GENEL_DENEME: [
    { name: "Matematik", questions: 40 },
    { name: "Türkçe", questions: 40 },
  ],
};

// LGS'de 3 yanlış 1 doğruyu, YKS'de 4 yanlış 1 doğruyu götürür
export const calcNet = (type: ExamType, correct: number, wrong: number) =>
  Math.round((correct - wrong / (type === "LGS" ? 3 : 4)) * 100) / 100;

export const STUDY_SUBJECTS = [
  "Matematik", "Geometri", "Türkçe", "Edebiyat", "Fizik", "Kimya",
  "Biyoloji", "Tarih", "Coğrafya", "Felsefe", "Din Kültürü", "İngilizce", "Diğer",
];

// 5025 sn -> "1s 23dk"
export const formatMinutes = (minutes: number) => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}s ${m}dk` : `${m}dk`;
};

import {GoogleGenerativeAI} from "@google/generative-ai";
import dotenv from "dotenv";
dotenv.config();  //Ortam değişkenlerini yükler

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY as string);
const model = genAI.getGenerativeModel({model: "gemini-2.5-flash"})

//Google AI'ı başlatır, API anahtarını `.env` dosyasından alır

//modül 1 : resimli soru analizi (mikro analiz)
//Öğrenci resim yükler → AI görseli okur → Soruyu çözer → JSON çıktı verir

export const analyzeMistakeImage = async (imageBuffer: Buffer, mimeType: string) => { //görselim ham hali bytedönüşümü 
  const prompt = `
    Sen uzman bir öğretmensin. HEr branşa hakimsin.  
    GÖREVİN:
    Ekli görseldeki soruyu analiz et.
    
    İSTENEN ÇIKTI (JSON FORMATINDA):
    Lütfen cevabı sadece saf JSON olarak ver, markdown ('''json) kullanma.
    {
      "lesson": "Dersin adı (Örn: Matematik, Fizik, Türkçe)",
      "topic": "Konu Başlığı (Örn: Türev, Üçgenler)",
      "solution": "Sorunun adım adım, detaylı, öğrencinin anlayacağı dilde çözümü (HTML formatında)",
      "hint": "Bu tarz soruları çözerken nelere dikkat edilmeli? (Kısa ipucu)"
    }
  `;

  const imagePart = { //Görseli base64 formatına çevirir (AI'ın okuyabileceği metin tabanlı format) . MIME türü ile dosya tipini bildirir


    inlineData :{
        data:imageBuffer.toString("base64"),
        mimeType: mimeType,
    },
  };
  const result = await model.generateContent([prompt, imagePart]); //Hem metni (prompt) hem görseli birlikte AI'a gönderir
  //Model'e şunu söyle: Bu promptu oku VE bu görsele bak, sonra bana cevap üret" . generateContent: oogle Gemini AI'ın beyin fonksiyonus
  const response = await result.response; 

let text = response.text();
  
  // TEMİZLİK: AI bazen ```json ... ``` ekler, onları siliyoruz.
  text = text.replace(/```json/g, "").replace(/```/g, "").trim();

  // JSON PARSE HATASINI YAKALA
  try {
    return JSON.parse(text);
  } catch (error) {
    console.error("AI JSON Döndürmedi, Ham Metin:", text);
    // Eğer JSON değilse manuel bir obje dönelim ki sistem çökmesin
    return {
      lesson: "Genel",
      topic: "Genel",
      solution: text, // AI'ın verdiği düz metni çözüm olarak kabul et
      hint: "Lütfen soruyu tekrar yükleyiniz."
    };
  }
};

// 2. MODÜL: HAFTALIK KOÇLUK (MAKRO ANALİZ)
// Öğrencinin birikmiş hatalarına bakar, genel strateji verir.
//birikmiş hatalar → İstatistik analizi → Kişiselleştirilmiş rapor → HTML çıktı

export const generateCoachingReport = async (studentName: string, data: CoachingData) => {
    const prompt = `
    Sen profesyonel bir eğitim koçusun.
    Öğrenci: ${studentName}

    Son 7 günde hata defterine eklediği soruların konu dağılımı:
    ${JSON.stringify(data.mistakesByTopic)}

    Son deneme sınavları (en yeniden eskiye, ders bazında netler):
    ${JSON.stringify(data.recentExams)}

    Son 7 günlük çalışma süresi (ders bazında, dakika):
    ${JSON.stringify(data.studyMinutesBySubject)}

    GÖREVİN:
    Bu verilere bakarak, öğrenciye HTML formatında bir "Haftalık Gelişim Raporu" yaz.
    Sadece rapor içeriğini döndür (<html>, <body> veya markdown kod bloğu kullanma);
    başlıklar için <h3>, listeler için <ul><li> kullan.

    KURALLAR:
    1. En çok hata yaptığı konuyu vurgula ("Kırmızı Alarm" de).
    2. Deneme sonuçları varsa ders ders ve genel netleri kıyasla, yükselen/düşen dersleri belirt.
    3. Hata yapmadığı veya az yaptığı dersler için tebrik et.
    4. Çalışma süresi ile hatalar arasında bağlantı kur (az çalışılan ama çok hata yapılan dersler).
    5. Önümüzdeki hafta için 3 tane net, uygulanabilir görev ver.
    6. Samimi, abilik/ablalık yapan bir ton kullan.
    7. Veri olmayan bölümleri uydurma; o bölüm için kısa bir öneri yaz.
  `;

  const result = await model.generateContent(prompt);
  const response = await result.response;

  return response.text().replace(/```html/g, "").replace(/```/g, "").trim();
};

export interface CoachingData {
  mistakesByTopic: { topic: string; count: number }[];
  recentExams: { examName: string; examType: string; totalNet: number; subjects: { subjectName: string; net: number }[] }[];
  studyMinutesBySubject: { subject: string; minutes: number }[];
}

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
      topic: "Genel",
      solution: text, // AI'ın verdiği düz metni çözüm olarak kabul et
      hint: "Lütfen soruyu tekrar yükleyiniz."
    };
  }
};

// 2. MODÜL: HAFTALIK KOÇLUK (MAKRO ANALİZ)
// Öğrencinin birikmiş hatalarına bakar, genel strateji verir.
//birikmiş hatalar → İstatistik analizi → Kişiselleştirilmiş rapor → HTML çıktı

export const generateCoachingReport = async (studentName: string, mistakeStats: any) => {
    const prompt = `
    Sen profesyonel bir eğitim koçusun.
    Öğrenci: ${studentName}
    
    Öğrencinin son dönemdeki hatalarının dağılımı:
    ${JSON.stringify(mistakeStats)}

    GÖREVİN:
    Bu istatistiklere bakarak, öğrenciye HTML formatında bir "Haftalık Gelişim Raporu" yaz.
    
    KURALLAR:
    1. En çok hata yaptığı konuyu vurgula ("Kırmızı Alarm" de).
    2. Haftalık ders ders ve genel netlerini kıyasla. 
    3. Hata yapmadığı veya az yaptığı dersler için tebrik et.
    4. Önümüzdeki hafta için 3 tane net, uygulanabilir görev ver.
    5. Samimi, abilik/ablalık yapan bir ton kullan.
    6. Derslere özel ve genel performans değerlendir. 
  `;

  const result = await model.generateContent(prompt);
  const response = await result.response;

  return response.text();

};
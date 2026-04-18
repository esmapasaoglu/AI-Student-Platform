import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config();

async function listModels() {
  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY as string);
    
    console.log("🔍 API Anahtarı kontrol ediliyor...");
    
    // Mevcut modelleri listele
    // (Not: listModels fonksiyonu SDK'nın yeni sürümlerinde farklı olabilir,
    // en garanti yöntem basit bir model çağırmayı denemektir ama önce bunu deneyelim)
    
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    
    console.log("✅ Model bağlantısı deneniyor: gemini-1.5-flash");
    
    const result = await model.generateContent("Merhaba, çalışıyor musun?");
    const response = await result.response;
    
    console.log("🎉 BAŞARILI! Cevap:", response.text());

  } catch (error: any) {
    console.error("❌ HATA OLUŞTU:");
    console.error(error.message);
    
    if (error.message.includes("404")) {
        console.log("\n--- ÇÖZÜM ÖNERİSİ ---");
        console.log("Görünüşe göre 'gemini-1.5-flash' modeline erişimin yok veya bölgen kısıtlı.");
        console.log("Lütfen model ismini 'gemini-pro' olarak değiştirmeyi dene.");
    }
  }
}

listModels();
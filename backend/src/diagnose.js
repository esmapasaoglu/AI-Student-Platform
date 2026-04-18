// Bu dosya kütüphane kullanmaz, direkt API'ye sorar.
const https = require('https');
require('dotenv').config(); // .env dosyasını oku

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
    console.error("❌ HATA: .env dosyasında GEMINI_API_KEY bulunamadı!");
    process.exit(1);
}

const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;

console.log("🔍 Google API'ye soruluyor: Hangi modellerim açık?");

https.get(url, (res) => {
    let data = '';

    res.on('data', (chunk) => {
        data += chunk;
    });

    res.on('end', () => {
        try {
            const jsonData = JSON.parse(data);
            
            if (jsonData.error) {
                console.error("❌ API HATASI DÖNDÜ:");
                console.error(jsonData.error.message);
                console.log("\n💡 ÇÖZÜM: API Anahtarın geçersiz veya yanlış servisten alınmış.");
            } else {
                console.log("✅ BAŞARILI! Erişebildiğin Modeller:");
                console.log("------------------------------------------------");
                if (jsonData.models) {
                    jsonData.models.forEach(m => {
                        // Sadece işimize yarayanları gösterelim
                        if (m.name.includes("gemini")) {
                            console.log(`- ${m.name} (Desteklediği: ${m.supportedGenerationMethods})`);
                        }
                    });
                    console.log("------------------------------------------------");
                    console.log("👆 Yukarıdaki listeden bir model ismini 'ai.service.ts' dosyasına yazacağız.");
                } else {
                    console.log("⚠️ Liste boş döndü. Erişim iznin yok.");
                }
            }
        } catch (e) {
            console.error("JSON Parse hatası:", e);
        }
    });

}).on("error", (err) => {
    console.error("Bağlantı hatası:", err.message);
});
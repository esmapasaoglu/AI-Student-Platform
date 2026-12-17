import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Upload, ArrowLeft, Sparkles, X, CheckCircle2 } from "lucide-react";
import api from "../services/api"; // Garsonumuz (Axios)
import { safeHtml } from "../lib/sanitize";

export default function AddQuestion() {
  const navigate = useNavigate();
  
  // HAFIZA (State'ler)
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  
  // Yapay zekadan gelecek sonucu tutacağımız hafıza
  const [aiResult, setAiResult] = useState<any>(null);

  // Gizli dosya seçme butonuna tıklamak için referans (Kanca)
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Dosya seçildiğinde çalışacak fonksiyon
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      // Fotoğrafı ekranda göstermek için geçici bir URL oluşturuyoruz
      setPreviewUrl(URL.createObjectURL(file));
      setAiResult(null); // Yeni resim seçilirse eski sonucu temizle
      setError("");
    }
  };
// YAPAY ZEKAYA GÖNDERME FONKSİYONU
  const handleUpload = async () => {
    if (!selectedFile) return;

    setIsLoading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("image", selectedFile); 

      const response = await api.post("/ai/mistake", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      console.log("BACKEND'DEN GELEN HAM CEVAP:", response.data);

      let rawData = response.data?.data?.aiAnalysis || response.data?.aiAnalysis || response.data;
      
      // Ekrana basmak için varsayılan bir şablon hazırlıyoruz
      let finalAiResult = {
        topic: "Genel Soru Çözümü",
        solution: "",
        hint: "Adımları dikkatlice inceleyerek benzer soruları çözebilirsin."
      };

      if (typeof rawData === "string") {
        try {
          // Önce Gemini bize kurallı bir JSON mu göndermiş diye bakıyoruz
          const cleanString = rawData.replace(/```json/g, "").replace(/```/g, "").trim();
          finalAiResult = JSON.parse(cleanString);
        } catch (e) {
          console.log("Yapay zeka düz HTML gönderdi, metin parçalanıyor...");
          
          let gelenCozum = rawData;
          let gelenIpucu = "Adımları dikkatlice inceleyerek benzer soruları çözebilirsin.";

          // EĞER GELEN METİNDE "İpucu:" KELİMESİ VARSA METNİ İKİYE BÖL:
          if (gelenCozum.includes("İpucu:")) {
            const parcalar = gelenCozum.split("İpucu:"); // Metni "İpucu:" kelimesinden kopardık
            
            gelenCozum = parcalar[0]; // İlk parça çözümümüz
            
            // İkinci parça yapay zekanın asıl ipucusu (Varsa içindeki HTML etiketlerini temizliyoruz)
            gelenIpucu = parcalar[1].replace(/<\/?[^>]+(>|$)/g, "").trim(); 
          }

          finalAiResult.solution = gelenCozum;
          finalAiResult.hint = gelenIpucu; 
        }
      } else if (typeof rawData === "object") {
        // Eğer zaten hazır bir obje (kutu) geldiyse direkt kullan
        finalAiResult = rawData;
      }

      // Backend konuyu ayrı alanda (topicTag) kaydediyor; varsa onu göster
      if (response.data?.data?.topicTag) finalAiResult.topic = response.data.data.topicTag;

      console.log("EKRANA BASILACAK SON VERİ:", finalAiResult);
      setAiResult(finalAiResult); // Ve ekrana bas!

    } catch (err: any) {
      console.error(err);
      setError("Soru analiz edilirken bir hata oluştu. Lütfen tekrar deneyin.");
    } finally {
      setIsLoading(false);
    }
  };

  // Resmi İptal Etme
  const clearSelection = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setAiResult(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fdfbfb] to-[#f4efff] font-sans text-textDark pb-10">
      
      {/* Üst Bar */}
      <div className="bg-white/80 backdrop-blur-md px-6 py-4 flex items-center shadow-sm sticky top-0 z-50">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-full hover:bg-gray-100">
          <ArrowLeft className="w-6 h-6 text-textDark" />
        </button>
        <h1 className="text-xl font-bold ml-2">Yapay Zeka ile Çöz</h1>
      </div>

      <div className="px-6 mt-6">
        {/* Adım 1: Fotoğraf Yükleme Alanı */}
        {!aiResult && (
          <div className="bg-white rounded-4xl p-6 shadow-soft flex flex-col items-center text-center">
            
            {/* Gizli Input (Bunu saklıyoruz çünkü tasarımı çirkin) */}
            <input 
              type="file" 
              accept="image/*" // Sadece resim dosyaları
              className="hidden" 
              ref={fileInputRef}
              onChange={handleFileChange}
            />

            {!previewUrl ? (
              // Resim seçilmemişse gösterilecek alan
              <div 
                onClick={() => fileInputRef.current?.click()} // Tıklanınca gizli inputu tetikle
                className="w-full h-64 border-2 border-dashed border-primary/40 rounded-3xl flex flex-col items-center justify-center cursor-pointer hover:bg-primary/5 transition-colors"
              >
                <div className="bg-primary/10 p-4 rounded-full mb-4">
                  <Upload className="w-8 h-8 text-primary" />
                </div>
                <p className="font-semibold text-lg text-textDark">Fotoğraf Yükle veya Çek</p>
                <p className="text-sm text-textGray mt-2">Çözemediğin sorunun net bir fotoğrafını yükle.</p>
              </div>
            ) : (
              // Resim seçilmişse gösterilecek önizleme
              <div className="w-full relative">
                <button 
                  onClick={clearSelection}
                  className="absolute -top-3 -right-3 bg-red-500 text-white p-2 rounded-full shadow-lg hover:scale-110 transition-transform z-10"
                >
                  <X className="w-5 h-5" />
                </button>
                <img 
                  src={previewUrl} 
                  alt="Önizleme" 
                  className="w-full max-h-80 object-contain rounded-2xl border-4 border-white shadow-md"
                />
              </div>
            )}

            {/* Hata Mesajı */}
            {error && <p className="text-red-500 text-sm mt-4">{error}</p>}

            {/* Gönder Butonu (Sadece resim seçiliyse çıkar) */}
            {previewUrl && (
              <button 
                onClick={handleUpload}
                disabled={isLoading}
                className={`mt-6 w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-2 text-white shadow-lg transition-all active:scale-95
                  ${isLoading ? 'bg-gray-400 animate-pulse' : 'bg-gradient-to-r from-primary to-purple-500 hover:shadow-xl hover:scale-[1.02]'}`}
              >
                {isLoading ? (
                  <>Analiz Ediliyor... Lütfen Bekleyin ⏳</>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    Yapay Zekaya Gönder
                  </>
                )}
              </button>
            )}
          </div>
        )}

        {/* Adım 2: Yapay Zeka Sonucu */}
        {aiResult && (
          <div className="mt-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-white rounded-4xl p-6 shadow-soft">
              <div className="flex items-center gap-2 text-green-500 mb-4 border-b border-gray-100 pb-4">
                <CheckCircle2 className="w-6 h-6" />
                <h2 className="text-lg font-bold">Çözüm Tamamlandı</h2>
              </div>
              
              <div className="mb-4">
                <span className="text-xs font-bold bg-primary/10 text-primary px-3 py-1 rounded-full uppercase tracking-wider">
                  Konu: {aiResult.topic}
                </span>
              </div>

              {/* AI'dan gelen HTML çözümü ekrana basıyoruz */}
              <div 
                className="prose prose-purple max-w-none text-textDark text-sm"
                dangerouslySetInnerHTML={safeHtml(aiResult.solution)}
              />

              <div className="mt-6 p-4 bg-yellow-50 rounded-2xl border border-yellow-100">
                <p className="text-sm font-semibold text-yellow-800 mb-1">💡 İpucu:</p>
                <p className="text-sm text-yellow-700">{aiResult.hint}</p>
              </div>

              <button 
                onClick={clearSelection}
                className="mt-6 w-full py-3 bg-gray-100 text-textDark font-semibold rounded-xl hover:bg-gray-200 transition-colors"
              >
                Yeni Soru Yükle
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
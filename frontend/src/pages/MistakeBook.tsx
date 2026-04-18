import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, BookOpen, Sparkles, X } from "lucide-react"; // X ikonu eklendi
import api from "../services/api";

export default function MistakeBook() {
  const navigate = useNavigate();
  const [mistakes, setMistakes] = useState<any[]>([]);
  const [isLoadingMistakes, setIsLoadingMistakes] = useState(true);
  
  // TIKLANAN SORUYU HAFIZADA TUTACAK STATE
  const [selectedMistake, setSelectedMistake] = useState<any | null>(null);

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fdfbfb] to-[#f4efff] font-sans text-textDark pb-10 relative">
      
      {/* Üst Bar */}
      <div className="bg-white/80 backdrop-blur-md px-6 py-4 flex items-center shadow-sm sticky top-0 z-40">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-full hover:bg-gray-100 transition-colors">
          <ArrowLeft className="w-6 h-6 text-textDark" />
        </button>
        <h1 className="text-xl font-bold ml-2 flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-rose-500" />
          Hata Defterim
        </h1>
      </div>

      <div className="px-6 mt-6">
        {isLoadingMistakes ? (
          <div className="text-center text-textGray py-8 animate-pulse font-medium">
            Geçmiş soruların yükleniyor... ⏳
          </div>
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
          <div className="space-y-4">
            {mistakes.map((mistake) => (
              // KARTA TIKLAMA ÖZELLİĞİ EKLENDİ (onClick)
              <div 
                key={mistake.id} 
                onClick={() => setSelectedMistake(mistake)}
                className="bg-white rounded-3xl p-4 shadow-sm flex gap-4 items-center border border-gray-50 transition-all hover:shadow-md cursor-pointer active:scale-95"
              >
                {/* Soru Fotoğrafı */}
                <div className="w-24 h-24 bg-gray-50 rounded-2xl flex-shrink-0 overflow-hidden border border-gray-100">
                  <img src={mistake.imageUrl} alt="Soru" className="w-full h-full object-cover" />
                </div>
                
                {/* Soru Detayları */}
                <div className="flex-1 overflow-hidden">
                  <span className="text-[10px] font-bold bg-rose-100 text-rose-600 px-3 py-1 rounded-full uppercase tracking-wider">
                    {mistake.topicTag}
                  </span>
                  <p className="text-sm font-semibold text-textDark mt-2 line-clamp-2 leading-tight">
                    Yapay Zeka Çözümü
                  </p>
                  <p className="text-xs text-textGray mt-2 flex items-center gap-1">
                    İncelemek için tıkla <span className="text-primary font-bold">›</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 🌟 SİHİRLİ PENCERE (MODAL) - SADECE BİR SORU SEÇİLİYSE AÇILIR */}
      {selectedMistake && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          
          {/* Pencerenin Kendisi */}
          <div className="bg-white w-full max-w-lg rounded-[2rem] max-h-[85vh] flex flex-col shadow-2xl animate-in slide-in-from-bottom-8">
            
            {/* Modal Üst Bar (Sabit) */}
            <div className="flex justify-between items-center p-5 border-b border-gray-100">
              <h3 className="font-bold text-lg text-textDark flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                Çözüm Detayı
              </h3>
              <button 
                onClick={() => setSelectedMistake(null)} 
                className="p-2 bg-gray-100 rounded-full hover:bg-red-100 hover:text-red-500 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal İçeriği (Kaydırılabilir) */}
            <div className="p-6 overflow-y-auto">
              
              {/* Orijinal Soru Fotoğrafı */}
              <div className="mb-6 rounded-2xl overflow-hidden border-2 border-gray-100">
                <img src={selectedMistake.imageUrl} alt="Orijinal Soru" className="w-full object-contain" />
              </div>

              {/* Konu Etiketi */}
              <div className="mb-4">
                <span className="text-xs font-bold bg-rose-100 text-rose-600 px-3 py-1 rounded-full uppercase tracking-wider">
                  {selectedMistake.topicTag}
                </span>
              </div>

              {/* Yapay Zeka Çözümü ve İpucu (Backend HTML olarak kaydediyordu) */}
              <div 
                className="prose prose-purple max-w-none text-textDark text-sm"
                dangerouslySetInnerHTML={{ __html: selectedMistake.aiAnalysis }}
              />
              
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
// src/pages/Dashboard.tsx
import { useState, useEffect } from "react"; 
import { useNavigate } from "react-router-dom";
// BookOpen ikonu eklendi (Hata defteri için)
import { Flag, Timer, ClipboardList, BarChart2, Sparkles, Home, Plus, User, Clock, Flame, BookOpen } from "lucide-react";

export default function Dashboard() {
  const navigate = useNavigate();
  const [userName, setUserName] = useState(""); 
  
  // Sadece Kullanıcı Adını Çekme Kaldı (Mistake kodları yeni sayfaya gitti)
  useEffect(() => {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        if (user && user.fullName) {
          setUserName(user.fullName.split(" ")[0]);
        }
      } catch (e) {
        console.error("User verisi okunamadı", e);
      }
    }
  }, []);

  // MENÜ KARTLARI (Yönlendirme linkleri eklendi, Hata Defteri 2. sıraya kondu!)
  const menuItems = [
    { title: "Sınav Sayacı", icon: <Clock className="text-purple-500 w-6 h-6" />, bgColor: "bg-purple-100", path: "/exam-timer" },
    { title: "Hata Defterim", icon: <BookOpen className="text-rose-500 w-6 h-6" />, bgColor: "bg-rose-100", path: "/mistake-book" },
    { title: "Hedefler", icon: <Flag className="text-green-500 w-6 h-6" />, bgColor: "bg-green-100", path: "/goals" },
    { title: "Kronometre", icon: <Timer className="text-orange-500 w-6 h-6" />, bgColor: "bg-orange-100", path: "/stopwatch" },
    { title: "Haftalık Rapor", icon: <ClipboardList className="text-yellow-600 w-6 h-6" />, bgColor: "bg-yellow-100", path: "/report" },
    { title: "İstatistik", icon: <BarChart2 className="text-blue-500 w-6 h-6" />, bgColor: "bg-blue-100", path: "/stats" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fdfbfb] to-[#f4efff] pb-32 font-sans text-textDark">
      
      {/* 1. ÜST BÖLÜM */}
      <div className="px-6 pt-10 pb-6 rounded-b-4xl bg-white/40 shadow-sm backdrop-blur-md">
        <h1 className="text-2xl font-semibold mb-1 flex items-center gap-2">
          👋 İyi akşamlar, {userName}
        </h1>
        <p className="text-sm text-textGray mb-4">
          Bugün 2s 45dk çalıştın<br />
          Hedefine %72 yaklaştın
        </p>
        
        {/* İlerleme Çubuğu */}
        <div className="w-full bg-purple-100 rounded-full h-3 mb-4">
          <div className="bg-primary h-3 rounded-full w-[72%]"></div>
        </div>

        {/* Streak Kartı */}
        <div className="flex items-center justify-between bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 font-medium">
            <Flame className="text-orange-500 w-5 h-5" />
            <span>5 gün üst üste çalıştın</span>
          </div>
          <span className="text-gray-400">›</span>
        </div>
      </div>

      {/* 2. ORTA BÖLÜM: Grid (TIKLANABİLİR YAPILDI) */}
      <div className="px-6 mt-6 grid grid-cols-2 gap-4">
        {menuItems.map((item, index) => (
          <button 
            key={index}
            onClick={() => item.path && navigate(item.path)} // Butona tıklama özelliği
            className="bg-white p-4 rounded-3xl shadow-soft flex flex-col items-start gap-3 hover:scale-105 transition-transform active:scale-95 text-left w-full"
          >
            <div className={`p-3 rounded-2xl ${item.bgColor}`}>
              {item.icon}
            </div>
            <span className="font-medium text-sm text-textDark">{item.title}</span>
          </button>
        ))}
      </div>

      {/* 3. YÜZEN AI BUTONU */}
      <button 
        onClick={() => navigate("/add-question")} 
        className="fixed bottom-28 right-6 w-16 h-16 flex-shrink-0 bg-gradient-to-r from-primary to-purple-500 rounded-full shadow-[0_10px_25px_rgba(155,135,245,0.4)] hover:scale-110 transition-all flex items-center justify-center z-50"
      >
        <Sparkles className="w-8 h-8 text-white" />
        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full border-2 border-white shadow-sm">
          AI
        </span>
      </button>

      {/* 4. ALT MENÜ */}
      <div className="fixed bottom-0 w-full bg-white/90 backdrop-blur-xl border-t border-gray-100 rounded-t-3xl shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.1)] z-40">
        <div className="flex justify-around items-end pb-4 pt-2 px-4">
          
          <button className="flex flex-col items-center gap-1 text-primary w-16">
            <Home className="w-6 h-6" />
            <span className="text-[10px] font-semibold">Home</span>
          </button>

          {/* Soru Ekle Butonu */}
          <button 
            onClick={() => navigate("/add-question")} 
            className="flex flex-col items-center gap-1 text-gray-400 hover:text-primary transition-colors relative -top-4 w-16"
          >
            <div className="bg-primary text-white w-14 h-14 flex-shrink-0 flex items-center justify-center rounded-full shadow-lg border-4 border-[#fdfbfb]">
              <Plus className="w-7 h-7" />
            </div>
            <span className="text-[10px] font-medium text-textDark">Soru Ekle</span>
          </button>

          <button className="flex flex-col items-center gap-1 text-gray-400 hover:text-primary transition-colors w-16">
            <User className="w-6 h-6" />
            <span className="text-[10px] font-medium">Profil</span>
          </button>

        </div>
      </div>

    </div>
  );
}
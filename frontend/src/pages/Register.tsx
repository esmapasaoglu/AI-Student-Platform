import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserPlus } from "lucide-react";
import api from "../services/api"; // Garsonumuzu çağırdık
import { ROLE_LABELS, type Role } from "../lib/auth";

export default function Register() {
  // 1. REACT HAFIZASI (State)
  // Kullanıcının kutucuklara yazdığı yazıları anlık olarak burada tutacağız
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("STUDENT");
  
  // Hata veya başarı mesajlarını göstermek için
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Başarılı kayıttan sonra Login sayfasına yönlendirmek için
  const navigate = useNavigate();

  // 2. BUTONA BASILINCA ÇALIŞACAK FONKSİYON
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); // Sayfanın klasik HTML mantığıyla yenilenmesini engeller
    setError(""); // Önceki hataları temizle
    setIsLoading(true); // Yükleniyor durumunu başlat

    try {
      // Garson (axios) aracılığıyla Mutfağa (backend) siparişi (verileri) gönderiyoruz
      await api.post("/auth/register", {
        fullName: fullName,
        email: email,
        password: password,
        role: role,
      });

      // Eğer hata çıkmazsa ve buraya gelirsek, kayıt başarılı demektir!
      alert("Kayıt Başarılı! Şimdi giriş yapabilirsiniz."); 
      navigate("/login"); // Kullanıcıyı Login sayfasına şutla

    } catch (err: any) {
      // Mutfaktan bir hata dönerse (Örn: Bu email zaten kayıtlı)
      if (err.response && err.response.data && err.response.data.error) {
        setError(err.response.data.error); // Backend'in gönderdiği hata mesajını al
      } else {
        setError("Kayıt olurken bir hata oluştu. Sunucu açık mı?");
      }
    } finally {
      setIsLoading(false); // İşlem bitti, butonu normale döndür
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-white/80 backdrop-blur-xl w-full max-w-md p-8 rounded-4xl shadow-soft">
        
        <div className="text-center mb-8">
          <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <UserPlus className="text-primary w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-textDark">Aramıza Katıl 🚀</h1>
          <p className="text-textGray mt-2 text-sm">AI destekli öğrenme yolculuğuna başla.</p>
        </div>

        {/* EĞER HATA VARSA KIRMIZI KUTU İÇİNDE GÖSTER */}
        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-600 rounded-xl text-sm text-center">
            {error}
          </div>
        )}

        {/* Formu submit olayına bağlıyoruz */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Rol seçimi: öğrenci, veli veya öğretmen */}
          <div>
            <label className="block text-sm font-medium text-textDark mb-1 ml-1">Ben bir...</label>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(ROLE_LABELS) as Role[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  aria-pressed={role === r}
                  className={`py-3 px-1 rounded-2xl text-[13px] font-semibold whitespace-nowrap transition-colors ${
                    role === r ? "bg-primary text-white shadow-md" : "bg-gray-50 text-textDark hover:bg-purple-50"
                  }`}
                >
                  {r === "STUDENT" ? "🎓" : r === "PARENT" ? "👪" : "👩‍🏫"} {ROLE_LABELS[r]}
                </button>
              ))}
            </div>
            {role !== "STUDENT" && (
              <p className="text-xs text-textGray mt-2 ml-1">Kayıttan sonra öğrencinin profilindeki bağlantı koduyla onu takip edebilirsin.</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-textDark mb-1 ml-1">Ad Soyad</label>
            <input 
              type="text" 
              required
              value={fullName} // Değeri state'ten alır
              onChange={(e) => setFullName(e.target.value)} // Klavye basıldıkça hafızayı günceller
              placeholder="Ahmet Yılmaz"
              className="w-full px-4 py-3 rounded-2xl bg-gray-50 border-none focus:ring-2 focus:ring-primary outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-textDark mb-1 ml-1">E-posta</label>
            <input 
              type="email" 
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ornek@ogrenci.com"
              className="w-full px-4 py-3 rounded-2xl bg-gray-50 border-none focus:ring-2 focus:ring-primary outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-textDark mb-1 ml-1">Şifre</label>
            <input 
              type="password" 
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="En az 6 karakter"
              className="w-full px-4 py-3 rounded-2xl bg-gray-50 border-none focus:ring-2 focus:ring-primary outline-none transition-all"
            />
          </div>

          <button 
            type="submit"
            disabled={isLoading} // Yüklenirken butona basılmasın
            className={`w-full text-white font-semibold py-3.5 rounded-2xl shadow-md transition-all active:scale-95 mt-2 
              ${isLoading ? 'bg-gray-400 cursor-not-allowed' : 'bg-primary hover:bg-primaryHover'}`}
          >
            {isLoading ? 'Kaydediliyor...' : 'Ücretsiz Kayıt Ol'}
          </button>
        </form>

        <p className="text-center text-sm text-textGray mt-6">
          Zaten bir hesabın var mı?{" "}
          <Link to="/login" className="text-primary font-bold hover:underline">
            Giriş Yap
          </Link>
        </p>
      </div>
    </div>
  );
}
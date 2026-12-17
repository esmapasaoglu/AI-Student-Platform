import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogIn } from "lucide-react";
import api from "../services/api"; // Garsonumuzu (Axios) import ediyoruz
import { homeFor } from "../lib/auth";

export default function Login() {
  // 1. REACT HAFIZASI (Kullanıcının yazdıklarını tutarız)
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  // Hata ve Yüklenme durumları
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Yönlendirme motorumuz
  const navigate = useNavigate();

  // 2. GİRİŞ YAP BUTONUNA BASILINCA ÇALIŞACAK FONKSİYON
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); // Sayfa yenilenmesini durdur
    setError(""); 
    setIsLoading(true);

    try {
      // Backend'deki Login kapısını çalıyoruz
      const response = await api.post("/auth/login", {
        email: email,
        password: password
      });

      // 3. SİHİRLİ AN: Token'ı Tarayıcının Kasasına (localStorage) Kaydet
      // response.data.token, Backend'in bize gönderdiği uzun şifreli metindir
      localStorage.setItem("token", response.data.token);
      
      // Kullanıcının adını falan da kaydedebiliriz (Opsiyonel ama iyi olur)
      localStorage.setItem("user", JSON.stringify(response.data.user));

      // 4. Rolüne göre yönlendir: öğrenci ana sayfaya, veli/öğretmen panele
      navigate(homeFor(response.data.user.role));

    } catch (err: any) {
      // Şifre yanlışsa veya kullanıcı yoksa hatayı yakala ve ekrana bas
      if (err.response && err.response.data && err.response.data.error) {
        setError(err.response.data.error);
      } else {
        setError("Giriş yapılamadı. Sunucu bağlantınızı kontrol edin.");
      }
    } finally {
      setIsLoading(false); // İşlem bitti
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-white/80 backdrop-blur-xl w-full max-w-md p-8 rounded-4xl shadow-soft">
        
        <div className="text-center mb-8">
          <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <LogIn className="text-primary w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-textDark">Hoş Geldin! 👋</h1>
          <p className="text-textGray mt-2 text-sm">Devam etmek için hesabına giriş yap.</p>
        </div>

        {/* HATA MESAJI KUTUSU */}
        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-600 rounded-xl text-sm text-center">
            {error}
          </div>
        )}

        {/* FORMU FONKSİYONA BAĞLADIK */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-textDark mb-1 ml-1">E-posta</label>
            <input 
              type="email" 
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)} // Hafızayı güncelle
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
              onChange={(e) => setPassword(e.target.value)} // Hafızayı güncelle
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-2xl bg-gray-50 border-none focus:ring-2 focus:ring-primary outline-none transition-all"
            />
          </div>

          <div className="flex justify-end">
            <a href="#" className="text-sm text-primary hover:underline font-medium">
              Şifremi unuttum
            </a>
          </div>

          <button 
            type="submit"
            disabled={isLoading}
            className={`w-full text-white font-semibold py-3.5 rounded-2xl shadow-md transition-all active:scale-95 
              ${isLoading ? 'bg-gray-400 cursor-not-allowed' : 'bg-primary hover:bg-primaryHover'}`}
          >
            {isLoading ? 'Giriş Yapılıyor...' : 'Giriş Yap'}
          </button>
        </form>

        <p className="text-center text-sm text-textGray mt-6">
          Hesabın yok mu?{" "}
          <Link to="/register" className="text-primary font-bold hover:underline">
            Hemen Kayıt Ol
          </Link>
        </p>
      </div>
    </div>
  );
}
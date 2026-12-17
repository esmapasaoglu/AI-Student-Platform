import { useLocation, useNavigate } from "react-router-dom";
import { Home, Plus, User, Users } from "lucide-react";
import { getRole } from "../lib/auth";

// Ana sayfa / panel ve profilde görünen alt menü
export default function BottomNav() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isStudent = getRole() === "STUDENT";
  const itemClass = (path: string) =>
    `flex flex-col items-center gap-1 w-16 transition-colors ${pathname === path ? "text-primary" : "text-gray-400 hover:text-primary"}`;

  return (
    <div className="fixed bottom-0 w-full bg-white/90 backdrop-blur-xl border-t border-gray-100 rounded-t-3xl shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.1)] z-40">
      <div className="flex justify-around items-end pb-4 pt-2 px-4">
        {isStudent ? (
          <button onClick={() => navigate("/dashboard")} className={itemClass("/dashboard")}>
            <Home className="w-6 h-6" />
            <span className="text-[10px] font-semibold">Ana Sayfa</span>
          </button>
        ) : (
          <button onClick={() => navigate("/panel")} className={itemClass("/panel")}>
            <Users className="w-6 h-6" />
            <span className="text-[10px] font-semibold">Öğrencilerim</span>
          </button>
        )}

        {isStudent && (
          <button onClick={() => navigate("/add-question")} className="flex flex-col items-center gap-1 text-gray-400 hover:text-primary transition-colors relative -top-4 w-16">
            <div className="bg-primary text-white w-14 h-14 flex-shrink-0 flex items-center justify-center rounded-full shadow-lg border-4 border-[#fdfbfb]">
              <Plus className="w-7 h-7" />
            </div>
            <span className="text-[10px] font-medium text-textDark">Soru Ekle</span>
          </button>
        )}

        <button onClick={() => navigate("/profile")} className={itemClass("/profile")}>
          <User className="w-6 h-6" />
          <span className="text-[10px] font-medium">Profil</span>
        </button>
      </div>
    </div>
  );
}

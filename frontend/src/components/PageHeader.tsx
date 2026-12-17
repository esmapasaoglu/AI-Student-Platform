import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

// Tüm iç sayfalarda kullanılan ortak üst bar
export default function PageHeader({ title, icon, action }: { title: string; icon?: ReactNode; action?: ReactNode }) {
  const navigate = useNavigate();
  return (
    <div className="bg-white/80 backdrop-blur-md px-6 py-4 flex items-center shadow-sm sticky top-0 z-40">
      <button onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-full hover:bg-gray-100 transition-colors" aria-label="Geri">
        <ArrowLeft className="w-6 h-6 text-textDark" />
      </button>
      <h1 className="text-xl font-bold ml-2 flex items-center gap-2 flex-1">
        {icon}
        {title}
      </h1>
      {action}
    </div>
  );
}

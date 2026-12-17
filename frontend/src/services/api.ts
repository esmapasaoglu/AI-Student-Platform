import axios, { isAxiosError } from "axios";

const api = axios.create({
  // .env içinde VITE_API_URL tanımlanırsa o kullanılır (canlı ortam için)
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000/api",
});

// Her isteğe token'ı otomatik ekle
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const isAuthCall = error.config?.url?.startsWith("/auth/");
    // 401 = token yok / geçersiz / süresi dolmuş -> tekrar giriş. (403 = bu işlem için yetki yok, oturum kapatılmaz)
    if (status === 401 && !isAuthCall) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// Backend'in döndürdüğü hata mesajını kullanıcıya gösterilecek metne çevirir
export const errorMessage = (err: unknown, fallback: string): string =>
  (isAxiosError(err) && err.response?.data?.error) || fallback;

export default api;

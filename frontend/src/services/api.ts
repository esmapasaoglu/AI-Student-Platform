import axios from "axios"; // Süslü parantezli kısmı sildik

const api = axios.create({
  baseURL: "http://localhost:3000/api",
});

api.interceptors.request.use(
  (config: any) => { // Buradaki katı kuralı esnetip "any" yaptık
    const token = localStorage.getItem("token");
    
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  }, 
  (error: any) => {
    return Promise.reject(error);
  }
);

export default api;
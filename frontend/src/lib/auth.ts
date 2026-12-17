export type Role = "STUDENT" | "TEACHER" | "PARENT";

export const ROLE_LABELS: Record<Role, string> = { STUDENT: "Öğrenci", TEACHER: "Öğretmen", PARENT: "Veli" };

// Giriş yapan kullanıcının rolü (girişte localStorage'a kaydedilir)
export const getRole = (): Role => {
  try {
    return JSON.parse(localStorage.getItem("user") || "{}").role || "STUDENT";
  } catch {
    return "STUDENT";
  }
};

// Öğrenci ana sayfaya, veli/öğretmen panele
export const homeFor = (role: Role) => (role === "STUDENT" ? "/dashboard" : "/panel");

import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";  //jsonwebtoken: JWT token'larını oluşturmak ve doğrulamak için kullanılan kütüphane

// TypeScript'e "Request" nesnesinin içinde "user" olabileceğini öğretiyoruz
export interface AuthRequest extends Request {
  user?: any;  //Biz token'dan çıkan kullanıcı bilgisini req.user'a ekleyeceğiz.. Request'in içinde user da olabilir
}

// 1. Header'dan Token'ı al
export const authenticateToken = (req: AuthRequest, res: Response, next: NextFunction) => {
//req: Gelen istek (bizim AuthRequest tipinde)
//res: Gönderilecek cevap
//next: "Yoluna devam et" demek için kullanılan fonksiyon
const authHeader = req.headers["authorization"];
const token = authHeader && authHeader.split(" ")[1];

if(!token){
    return res.status(401).json({
        error: "Erişim reddedildi. Token gerekli!"});
    }

try{
    const verified = jwt.verify(token, process.env.JWT_SECRET as string);
    req.user= verified;// Token'ın içindeki bilgiyi (id, role) isteğe ekle
    next(); //her şey yolunda sıradaki işleme geç 
} catch (error) {
    res.status(401).json({error: "Geçersiz veya süresi dolmuş token!"}); // 401: tekrar giriş gerekli (403 = yetki yok)
}
};
// Sadece belirtilen rollerin erişebildiği rotalar için (authenticateToken'dan sonra kullanılır)
// Örn: router.use(authenticateToken, requireRole("STUDENT"))
export const requireRole =
  (...roles: string[]) =>
  (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: "Bu işlem için yetkin yok." });
    }
    next();
  };

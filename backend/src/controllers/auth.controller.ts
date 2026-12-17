import {Request, Response} from "express";
import { registerUser, loginUser } from "../services/auth.service";
import { AuthRequest } from "../middlewares/auth.middleware";
import { getProfile } from "../services/user.service";

export const register = async (req: Request, res:Response ) => {
    try {
        //1. kullanıcıdan gelen veriyi al  (body)
        const userData = req.body; //express frontendden girilen veriyi req.body içine koyar 

        //2.servise gönder (işi yaptır)
        const newUser = await registerUser(userData);

        //3.başarılı cevap dön 
        res.status(201).json({ 
            message : "Kayıt işlemi başarılı!", 
            user: newUser,
        });
    } catch (error: any) { //typeScriptte hata belirsizdir any diyerek erişim sağlıyoruz 
        // 4. Hata varsa yakala ve cevap dön (400: Bad Request) kullanıcı hatası 
        res.status(400).json({
            error: error.message || "Bir hata oluştu."
        }); //eğer servis özel bir hata fırlattıysa onu kullanıcıya gösterir 
    }//Neden try–catch? kayıt sırasında hata çıkabilir. uygulama çökmemeli hataları yakalayıp cevap dönmeli. email kayıtlı- eksik alan vb.

};

export const login = async (req: Request, res: Response) => {
    try {
        const {email, password} = req.body; //kullanıcın gönderdiği veriler burada bulunur
        const result = await loginUser({email,password}); //import ettiğimiz loginUser fonksiyonunu çağırıyoruz sonuç result değişkenine atanıyor 
        
        res.status(200).json({
            message: "Giriş başarılı!",
            token: result.token,
            user: result.user,
        });
    }catch (error: any){
        res.status(401).json({
            error: error.message || "Giriş Yapılamadı!"
        })
    }
};

export const getMe = async (req: AuthRequest, res: Response) => {
    try{
        // Middleware sayesinde req.user dolu geliyor
        res.status(200).json({
            message: "Profil bilgileri getirildi.",
            user: await getProfile(req.user.id), // Veritabanındaki güncel profil
        });
    }catch (error){
        res.status(500).json({ error: "Sunucu hatası!" })
    }

};
import { PrismaClient, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const prisma = new PrismaClient();

export const registerUser = async (data: any) => {
  const { email, password, fullName, role } = data;

  // 1. Bu e-posta daha önce alınmış mı kontrol et
  const existingUser = await prisma.user.findUnique({
    where: { email },
  });


  if (existingUser) {
    throw new Error("Bu e-posta adresi zaten kullanımda!");
  }

 if (!email || email.trim() === "") {
    throw new Error("E-posta alanı boş bırakılamaz!");
  }

  if (!password || password.trim() === "") {
    throw new Error("Şifre alanı boş bırakılamaz!");
  }

  // 2. Şifreyi Hash'le (Güvenlik)
  // "10" sayısı, şifreleme zorluk derecesidir (Salt rounds).
  const hashedPassword = await bcrypt.hash(password, 10);

  // 3. Kullanıcıyı Veritabanına Kaydet
  const newUser = await prisma.user.create({
    data: {
      email,
      password: hashedPassword, 
      fullName,
      role: role || "STUDENT", 
    },
  });

  // 4. Şifreyi geri döndürme (Güvenlik ihlali olur), sadece gerekli bilgileri dön.
  return {
    id: newUser.id,
    email: newUser.email,
    fullName: newUser.fullName,
    role: newUser.role,
  };
};

export const loginUser = async (data: any) => {
  const {email, password} = data ;

//1.Kullanıcı veritabnında var mı? 
 const user = await prisma.user.findUnique({ 
  where: {email},
 })

 if(!user){
  throw Error ("Kullanıcı bulunamadı!")
 }
//2.şifre doğrulama
const isPasswordValid =await bcrypt.compare(password, user.password)

if (!isPasswordValid){
  throw new Error("Hatalı şifre!");
}
//3. JWT token oluşturma (dijital bileklik) Kullanıcı her seferinde email ve şifre girmek yerine, bu token'ı kullanarak kendini tanıtacak.
const token =jwt.sign(
  {id: user.id, role:user.role}, 
  process.env.JWT_SECRET as string,  
  {expiresIn: "1d"} 
);
//4. Sonucu döndürme 
return{
  user: {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role : user.role,
  },
  token, //tokenı kullanıcıya veriyoruz
};
}
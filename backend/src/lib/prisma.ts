import { PrismaClient } from "@prisma/client";

// Tüm uygulamada tek bir veritabanı bağlantı havuzu kullanılır.
// (Her dosyada ayrı PrismaClient açmak bağlantı sayısını gereksiz artırır.)
const prisma = new PrismaClient();

export default prisma;

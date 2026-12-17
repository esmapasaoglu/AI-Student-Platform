import DOMPurify from "dompurify";

// Yapay zekâdan gelen HTML ekrana basılmadan önce temizlenir (XSS koruması)
export const safeHtml = (html: string) => ({ __html: DOMPurify.sanitize(html || "") });

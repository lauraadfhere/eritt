import Link from "next/link";
import "./globals.css";

export default function GlobalNotFound() {
  return (
    <html lang="ar" dir="rtl">
      <body className="grid min-h-screen place-items-center bg-white p-6 text-center text-text">
        <main>
          <h1 className="text-3xl font-semibold">404</h1>
          <p className="mt-2 text-muted">الصفحة غير موجودة · Page not found · Page introuvable</p>
          <Link href="/" className="mt-6 inline-block bg-brand px-5 py-2.5 font-semibold text-white">
            I Love English
          </Link>
        </main>
      </body>
    </html>
  );
}

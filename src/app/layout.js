import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const mono = JetBrains_Mono({
  variable: "--font-mono-code",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata = {
  title: {
    default: "KUMERU — Discover What's Happening",
    template: "%s | KUMERU",
  },
  description:
    "KUMERU (Kumpulan Event Terbaru) memudahkan kamu menemukan seminar, workshop, konferensi, teknologi, desain, musik, dan kegiatan komunitas dalam satu tempat.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={`${jakarta.variable} ${mono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#e8edf4] text-[#121521]">
        {children}
        <Toaster
          position="bottom-right"
          offset={{ bottom: 80, right: 20 }}
          toastOptions={{
            style: {
              background: "#14111d",
              color: "#eef1f6",
              border: "1px solid #2b243d",
              borderRadius: "10px",
              fontSize: "14px",
            },
          }}
        />
      </body>
    </html>
  );
}

import type {Metadata} from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css'; // Global styles

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'Dtunnel VPS & HWID Admin Panel',
  description: 'Panel de administración para túneles Dtunnel, gestión de usuarios, bloqueo de dispositivos mediante HWID, simulador de consola VPS, script de instalación y bot de Telegram interactivo.',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="es" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="font-sans antialiased text-[#E4E4E7] bg-[#0A0A0B] selection:bg-cyan-500 selection:text-slate-950" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}

import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Islamabad Schools (& Colleges) — Smart Campus Portal',
  description:
    'Modern School Management System, Public Admissions Portal, and Automated WhatsApp Parent Notifications for Islamabad Schools (& Colleges).',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${plusJakarta.variable} scroll-smooth`}>
      <body className="overflow-x-hidden font-sans antialiased selection:bg-emerald-500/20 selection:text-emerald-700">
        {children}
      </body>
    </html>
  );
}

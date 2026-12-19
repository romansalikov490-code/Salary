import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Forma — конструктор сайтов',
  description: 'Визуальный редактор страниц и мини-CMS',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}

import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import ClientLayoutWrapper from './ClientLayoutWrapper';
import { CartProvider } from '@/context/CartContext';
import GlobalLoader from '@/components/common/GlobalLoader';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Paydepo',
  description: 'Technology ecommerce platform for distributors and sellers',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
  <html lang="tr">
    <body
      className={`${geistSans.variable} ${geistMono.variable} antialiased bg-gray-50 text-gray-900 min-h-screen`}
    >
      <CartProvider>
        <ClientLayoutWrapper>
          <GlobalLoader />
          {children}
        </ClientLayoutWrapper>
      </CartProvider>
    </body>
  </html>
);

}

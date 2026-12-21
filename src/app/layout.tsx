import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import Providers from "@/components/providers";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"]
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"]
});

export const metadata: Metadata = {
  title: {
    default: "Corvane Barber Co. — Book your cut online",
    template: "%s · Corvane Barber Co."
  },
  description:
    "Online booking demo for a fictional barbershop: pick a service, a barber and a time, pay with Stripe (test mode) and manage your visits."
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable}`} suppressHydrationWarning>
      <body className="flex min-h-dvh flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

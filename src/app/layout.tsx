import type { Metadata } from "next";
import "./globals.css";
import {Manrope} from "next/font/google";



const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});


export const metadata: Metadata = {
  title: "Imajin - Bring Your Imagination to Life",
  description:
    "Imajin is the creative platform where ideas become reality. Share your vision, collaborate with creators, and build something extraordinary together.",
};

/* export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
} */

export default function RootLayout({
  children,
}:
{ 
  children: React.ReactNode;
}){
  return (
    <html lang="en" className={manrope.variable}>
      <body className={`${manrope.variable} font-manrope`}>
        {children}
      </body>
    </html>
  );
}

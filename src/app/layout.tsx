import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Vehicle Financing Analysis | OR Case Study 4 – USJ Group 04",
  description:
    "A Comparative Financial Analysis of Vehicle Financing Options in Sri Lanka. " +
    "Operational Research approach to monthly vehicle ownership cost modelling. " +
    "University of Sri Jayewardenepura – Faculty of Computing, Group 04.",
  keywords: "vehicle financing Sri Lanka, EMI calculator, leasing, bank loan, CBSL, operational research",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>{children}</body>
    </html>
  );
}

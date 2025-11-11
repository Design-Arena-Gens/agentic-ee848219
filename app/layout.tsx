import "./globals.css";
import { ReactNode } from "react";

const CLINIC_NAME = "Lumivian Clinic";

export const metadata = {
  title: `${CLINIC_NAME} Reception`,
  description: "Friendly Hindi-first virtual receptionist for clinic appointments."
};

type RootLayoutProps = {
  children: ReactNode;
};

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="hi">
      <body>{children}</body>
    </html>
  );
}

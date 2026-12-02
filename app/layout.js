import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/shadcn/overlays";
import { WorkflowProvider } from "@/context/WorkflowContext";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata = {
  title: "ID Cardo | Design System Foundation",
  description: "Enterprise School ID Card Management, Reseller Network & Manufacturing Platform - UI/UX Foundation",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans bg-slate-50 text-slate-900 selection:bg-blue-100 selection:text-blue-900">
        <WorkflowProvider>
          {children}
          <Toaster />
        </WorkflowProvider>
      </body>
    </html>
  );
}

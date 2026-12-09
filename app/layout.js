import { Manrope } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/shadcn/overlays";
import { WorkflowProvider } from "@/context/WorkflowContext";
import { ThemeProvider } from "@/context/ThemeContext";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

const THEME_INIT_SCRIPT = `(function(){try{var k="id_cardo_theme_preference";var p=localStorage.getItem(k)==="dark"?"dark":"light";var el=document.documentElement;if(p==="dark"){el.classList.add("dark");}else{el.classList.remove("dark");}el.dataset.theme=p;el.dataset.themePreference=p;el.style.colorScheme=p;if(localStorage.getItem("id_cardo_sidebar_collapsed")==="true"){el.classList.add("sidebar-collapsed");}else{el.classList.remove("sidebar-collapsed");}}catch(e){}})();`;

export const metadata = {
  title: "ID Cardo | Enterprise School ID Card Platform",
  description:
    "Enterprise School ID Card Management, Reseller Network & Manufacturing Platform",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col font-sans bg-[var(--bg-app)] text-[var(--text-primary)] selection:bg-blue-100 selection:text-blue-900">
        <ThemeProvider>
          <WorkflowProvider>
            {children}
            <Toaster />
          </WorkflowProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

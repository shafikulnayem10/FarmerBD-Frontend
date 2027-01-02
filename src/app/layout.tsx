import type { Metadata } from "next";
import { AppToaster } from "@/components/Toast";
import { FloatingAssistant } from "@/features/assistant/FloatingAssistant";
import { AuthProvider } from "@/lib/auth";
import "@fontsource/hind-siliguri/400.css";
import "@fontsource/hind-siliguri/500.css";
import "@fontsource/hind-siliguri/600.css";
import "@fontsource/hind-siliguri/700.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "FarmerBD",
  description: "Fresh produce, straight from the farmer.",
};

const THEME_SCRIPT = `try{if(localStorage.getItem("farmerbd_theme")==="dark")document.documentElement.dataset.theme="dark"}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-screen antialiased">
        <AuthProvider>
          {children}
          <FloatingAssistant />
        </AuthProvider>
        <AppToaster />
      </body>
    </html>
  );
}
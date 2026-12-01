import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { getCurrentUser } from "@/actions/users/get-current-user";
import { getModuleAccess } from "@/actions/users/get-module-access";
import { AppShell } from "@/components/layout/app-shell";
import { LanguageProvider } from "@/components/layout/language-provider";
import { version } from "../../package.json";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Controlling",
  description: "Controlling mit Microsoft Entra ID",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const currentUser = await getCurrentUser();
  const modules = currentUser ? await getModuleAccess() : [];

  return (
    <html
      lang="de"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <LanguageProvider>
          {currentUser ? (
            <AppShell
              fullName={currentUser.fullName}
              groups={currentUser.groups}
              version={version}
              modules={modules}
            >
              {children}
            </AppShell>
          ) : (
            children
          )}
        </LanguageProvider>
      </body>
    </html>
  );
}

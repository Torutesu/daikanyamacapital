import type { ReactNode } from "react";
import "../styles/globals.css";

export const metadata = {
  title: "daikanyama capital",
  description: "作りながら書く。制作ログと、AI プロダクトの定点観測。",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}

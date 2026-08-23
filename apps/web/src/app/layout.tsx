import type { ReactNode } from "react";
import "../styles/globals.css";

export const metadata = {
  title: "daikanyama capital",
  description: "不動産・REIT・企業財務のデータから、毎週ひとつ新しい数字を出す。",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}

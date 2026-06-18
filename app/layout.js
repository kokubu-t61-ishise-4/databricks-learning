import "@/styles/globals.css";

export const metadata = {
  title: "Databricks Learning",
  description: "実務スキルから資格取得まで。Databricksプロフェッショナルへの道",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}

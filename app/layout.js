import "./globals.css";

export const metadata = {
  title: "MNU Рейс · ЖИ мастер-класы",
  description: "Отырғызу талоны: квиз және топқа бөлу",
};
export const viewport = { width: "device-width", initialScale: 1, themeColor: "#0E0B14" };

export default function RootLayout({ children }) {
  return (
    <html lang="kk">
      <body>{children}</body>
    </html>
  );
}

import "./globals.css";

export const metadata = {
  title: "Kūkotava CMS — Kataloga un zīmola pārvaldība",
  description: "Protected Kūkotava café management interface.",
  robots: "noindex, nofollow",
  icons: {
    icon: "/media/brand/plate-clean-560.png",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="lv">
      <body>{children}</body>
    </html>
  );
}

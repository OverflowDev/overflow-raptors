import "./globals.css";

export const metadata = {
  title: {
    default: "Crypto Raptors",
    template: "%s | Crypto Raptors",
  },
  description: "A minimalist Discord giveaway bot with wallet collection and winner export.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        {children}
      </body>
    </html>
  );
}


import Footer from "./Footer";
import SiteHeader from "./SiteHeader";

export default function PageShell({ children }) {
  return (
    <>
      <SiteHeader />
      {children}
      <Footer />
    </>
  );
}


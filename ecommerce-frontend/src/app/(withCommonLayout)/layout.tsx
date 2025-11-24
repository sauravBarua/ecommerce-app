import Footer from "@/components/sections/Footer";
import Header from "@/components/sections/Header";
import { FloatingCart, CartNotifications } from "@/components/Shared/Cart";

const CommonLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <>
      <Header />
      <div className="min-h-screen">{children}</div>

      <Footer />

      {/* Global Cart Components */}
      <FloatingCart position="bottom-right" />
      <CartNotifications />
    </>
  );
};

export default CommonLayout;

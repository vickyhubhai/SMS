import { FloatingNavbar } from "@/components/shared/floating-navbar";
import { Footer } from "@/components/shared/footer";

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <FloatingNavbar />
      <main className="min-h-screen">{children}</main>
      <Footer />
    </>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuthStore } from "@/lib/store/auth-store";
import { Sidebar } from "@/components/dashboard/sidebar";
import { Header } from "@/components/dashboard/header";
import { LoadingSpinner } from "@/components/shared/loading-spinner";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  useEffect(() => {
    setTimeout(() => setMounted(true), 0);
  }, []);

  useEffect(() => {
    if (mounted && !isAuthenticated) {
      router.push("/login");
    }
  }, [mounted, isAuthenticated, router]);

  // Protect against role access mismatches:
  useEffect(() => {
    if (mounted && isAuthenticated && user) {
      const role = user.role;
      if (pathname.startsWith("/admin") && role !== "admin") {
        router.push(`/${role}`);
      } else if (pathname.startsWith("/teacher") && role !== "teacher") {
        router.push(`/${role}`);
      } else if (pathname.startsWith("/student") && role !== "student") {
        router.push(`/${role}`);
      }
    }
  }, [mounted, isAuthenticated, user, pathname, router]);

  if (!mounted || !isAuthenticated || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0a0a14] text-white">
        <LoadingSpinner size="lg" text="Verifying session..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-background overflow-hidden relative">
      {/* Mesh Background */}
      <div className="absolute inset-0 gradient-mesh-bg opacity-30 pointer-events-none z-0" />
      
      {/* Sidebar */}
      <Sidebar
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
        isOpen={isMobileSidebarOpen}
        setIsOpen={setIsMobileSidebarOpen}
        user={user}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 z-10 relative h-screen">
        {/* Header */}
        <Header
          isSidebarCollapsed={isSidebarCollapsed}
          setIsSidebarCollapsed={setIsSidebarCollapsed}
          setMobileSidebarOpen={setIsMobileSidebarOpen}
          user={user}
        />

        {/* Content Body */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

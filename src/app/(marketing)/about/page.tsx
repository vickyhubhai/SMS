import type { Metadata } from "next";
import { GraduationCap, MapPin, Phone, Mail, Clock } from "lucide-react";

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn about Academy Ledger — an enterprise-grade AI-powered attendance management system built for modern educational institutions.",
};

export default function AboutPage() {
  return (
    <div className="pt-24 pb-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Hero */}
        <div className="text-center mb-20">
          <div className="flex justify-center mb-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow-2xl shadow-violet-500/25">
              <GraduationCap className="h-8 w-8 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            About{" "}
            <span className="bg-gradient-to-r from-violet-500 to-indigo-500 bg-clip-text text-transparent">
              Academy Ledger
            </span>
          </h1>
          <p className="mt-6 text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            Academy Ledger is an enterprise-grade, AI-powered College Attendance
            Management System designed for modern educational institutions. Built
            with cutting-edge technology, it provides real-time attendance
            tracking, comprehensive analytics, and seamless management across
            departments.
          </p>
        </div>

        {/* Mission */}
        <div className="grid gap-12 md:grid-cols-2 mb-20">
          <div className="glass-card p-8">
            <h2 className="text-2xl font-bold mb-4">Our Mission</h2>
            <p className="text-muted-foreground leading-relaxed">
              To revolutionize attendance management in educational institutions
              by providing a world-class, technology-driven solution that saves
              time, improves accuracy, and provides actionable insights for
              better academic outcomes.
            </p>
          </div>
          <div className="glass-card p-8">
            <h2 className="text-2xl font-bold mb-4">Our Vision</h2>
            <p className="text-muted-foreground leading-relaxed">
              To become the gold standard for college attendance management
              systems across India, empowering institutions with AI-driven
              analytics, seamless real-time tracking, and enterprise-grade
              security.
            </p>
          </div>
        </div>

        {/* College Info */}
        <div className="glass-card p-8 md:p-12">
          <h2 className="text-2xl font-bold mb-8 text-center">
            College Information
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: MapPin,
                title: "Location",
                detail: "Mumbai, Maharashtra, India",
              },
              { icon: Phone, title: "Contact", detail: "+91 22 XXXX XXXX" },
              {
                icon: Mail,
                title: "Email",
                detail: "admin@academy-ledger.edu",
              },
              {
                icon: Clock,
                title: "Office Hours",
                detail: "Mon - Sat, 9:00 AM - 5:00 PM",
              },
            ].map((info) => (
              <div key={info.title} className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-violet-500/10">
                  <info.icon className="h-5 w-5 text-violet-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm">{info.title}</h3>
                  <p className="text-sm text-muted-foreground">{info.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Features",
  description:
    "Discover the powerful features of Academy Ledger — real-time attendance tracking, AI analytics, smart reports, and enterprise security for modern colleges.",
};

export default function FeaturesPage() {
  return (
    <div className="pt-24 pb-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Powerful{" "}
            <span className="bg-gradient-to-r from-violet-500 to-indigo-500 bg-clip-text text-transparent">
              Features
            </span>
          </h1>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            Everything your institution needs for seamless attendance management,
            from real-time tracking to comprehensive analytics.
          </p>
        </div>

        {/* Feature sections will be expanded in Phase 9 */}
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {[
            {
              title: "Real-time Attendance Sync",
              desc: "Attendance updates appear instantly on student dashboards the moment a teacher marks them.",
            },
            {
              title: "Department-wise Organization",
              desc: "Structured attendance for BCA and BSc IT departments, organized by academic year with subject-level granularity.",
            },
            {
              title: "AI-Powered Analytics",
              desc: "Intelligent insights into attendance patterns, at-risk students, and trend analysis with predictive capabilities.",
            },
            {
              title: "Enterprise Security",
              desc: "JWT authentication, 2FA, rate limiting, CSRF protection, encrypted passwords with Argon2, and comprehensive audit logs.",
            },
            {
              title: "Smart Reports",
              desc: "Generate PDF, Excel, and CSV reports for individuals, classes, departments, or the entire institution.",
            },
            {
              title: "QR Code Attendance",
              desc: "Each student gets a unique QR code for quick attendance verification and status checking.",
            },
            {
              title: "Leave Management",
              desc: "Complete leave request workflow — students apply, teachers approve or reject, with automated notifications.",
            },
            {
              title: "Accessibility First",
              desc: "WCAG AA compliant with full keyboard navigation, screen reader support, high contrast mode, and reduced motion.",
            },
            {
              title: "Future-Ready Architecture",
              desc: "Built to support face recognition, RFID, biometrics, parent portal, mobile apps, and WhatsApp notifications.",
            },
          ].map((feature) => (
            <div
              key={feature.title}
              className="glass-card p-6 group"
            >
              <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

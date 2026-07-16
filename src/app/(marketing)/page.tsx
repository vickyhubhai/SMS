"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  CalendarCheck,
  BarChart3,
  Shield,
  Zap,
  Users,
  Bell,
  QrCode,
  FileBarChart,
  GraduationCap,
  BookOpen,
  Clock,
  Globe,
  ArrowRight,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { AnimatedCounter } from "@/components/shared/animated-counter";
import { GlassCard } from "@/components/shared/glass-card";
import { GradientText } from "@/components/shared/gradient-text";

// ============================================
// Hero Section
// ============================================
function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
      {/* Background Effects */}
      <div className="absolute inset-0 gradient-mesh-bg" />
      <div className="absolute top-20 left-10 h-72 w-72 rounded-full bg-violet-500/10 blur-[120px] animate-float" />
      <div
        className="absolute bottom-20 right-10 h-96 w-96 rounded-full bg-indigo-500/10 blur-[120px]"
        style={{ animationDelay: "2s" }}
      />
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[600px] w-[600px] rounded-full bg-purple-500/5 blur-[150px]"
      />

      {/* Grid pattern overlay */}
      <div
        className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(139,92,246,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(139,92,246,0.3) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-4 py-1.5 text-sm font-medium text-violet-400">
            <Sparkles className="h-3.5 w-3.5" />
            AI-Powered Attendance Management
          </span>
        </motion.div>

        {/* Heading */}
        <motion.h1
          className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <span className="block text-foreground">Transform Your</span>
          <span className="block mt-2">
            <GradientText className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold">
              College Attendance
            </GradientText>
          </span>
          <span className="block text-foreground mt-2">Management</span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          Enterprise-grade, real-time attendance tracking with AI insights,
          beautiful analytics, and seamless management for modern educational
          institutions.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
        >
          <Link
            href="/login"
            className="group inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 px-8 py-4 text-base font-semibold text-white shadow-2xl shadow-violet-500/25 transition-all hover:shadow-violet-500/40 hover:scale-[1.02] active:scale-[0.98] btn-premium"
          >
            Get Started
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <Link
            href="/features"
            className="inline-flex items-center gap-2 rounded-2xl border border-border/50 bg-background/50 backdrop-blur-sm px-8 py-4 text-base font-semibold text-foreground transition-all hover:bg-muted/50 hover:border-border"
          >
            View Features
          </Link>
        </motion.div>

        {/* Trust indicators */}
        <motion.div
          className="mt-16 flex flex-wrap items-center justify-center gap-8 text-sm text-muted-foreground"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.7 }}
        >
          {[
            "Real-time Sync",
            "99.9% Uptime",
            "Enterprise Security",
            "WCAG AA Accessible",
          ].map((item) => (
            <span key={item} className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              {item}
            </span>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

// ============================================
// Features Section
// ============================================
const features = [
  {
    icon: CalendarCheck,
    title: "Smart Attendance",
    description:
      "Mark attendance with one click. Support for present, absent, late, medical leave, and more.",
    color: "from-emerald-500 to-teal-600",
  },
  {
    icon: BarChart3,
    title: "Deep Analytics",
    description:
      "Comprehensive attendance analytics with heatmaps, trends, and AI-powered insights.",
    color: "from-blue-500 to-indigo-600",
  },
  {
    icon: Zap,
    title: "Real-time Updates",
    description:
      "Instant attendance sync across all dashboards. Students see updates the moment they're marked.",
    color: "from-amber-500 to-orange-600",
  },
  {
    icon: Shield,
    title: "Enterprise Security",
    description:
      "Bank-grade encryption, 2FA, JWT tokens, rate limiting, and comprehensive audit logs.",
    color: "from-violet-500 to-purple-600",
  },
  {
    icon: QrCode,
    title: "QR Attendance",
    description:
      "Scan QR codes for quick attendance verification. Future-ready for RFID and biometrics.",
    color: "from-pink-500 to-rose-600",
  },
  {
    icon: FileBarChart,
    title: "Smart Reports",
    description:
      "Generate PDF, Excel, and CSV reports. Department-wise, subject-wise, and student-wise.",
    color: "from-cyan-500 to-blue-600",
  },
  {
    icon: Bell,
    title: "Smart Notifications",
    description:
      "Automated low-attendance alerts, leave approvals, and real-time announcements.",
    color: "from-red-500 to-pink-600",
  },
  {
    icon: Globe,
    title: "Multi-Department",
    description:
      "Support for BCA and BSc IT departments with year-wise organization and timetables.",
    color: "from-teal-500 to-emerald-600",
  },
];

function FeaturesSection() {
  return (
    <section className="relative py-32 overflow-hidden" id="features">
      <div className="absolute inset-0 gradient-mesh-bg opacity-50" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          className="text-center mb-20"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-4 py-1.5 text-sm font-medium text-violet-400 mb-6">
            <Sparkles className="h-3.5 w-3.5" />
            Features
          </span>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            Everything you need to{" "}
            <GradientText>manage attendance</GradientText>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
            A comprehensive suite of tools designed for modern educational
            institutions.
          </p>
        </motion.div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.08 }}
            >
              <GlassCard className="h-full p-6 group">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${feature.color} shadow-lg mb-4 transition-transform group-hover:scale-110`}
                >
                  <feature.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ============================================
// Stats Section
// ============================================
function StatsSection() {
  const stats = [
    { value: 2500, suffix: "+", label: "Students Managed" },
    { value: 99.9, suffix: "%", label: "System Uptime", decimals: 1 },
    { value: 150, suffix: "K+", label: "Attendance Records" },
    { value: 50, suffix: "+", label: "Faculty Members" },
  ];

  return (
    <section className="relative py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl glass-card p-12 md:p-16">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                className="text-center"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <div className="text-3xl font-extrabold sm:text-4xl lg:text-5xl">
                  <AnimatedCounter
                    value={stat.value}
                    suffix={stat.suffix}
                    decimals={stat.decimals || 0}
                    className="bg-gradient-to-r from-violet-500 to-indigo-500 bg-clip-text text-transparent"
                  />
                </div>
                <p className="mt-2 text-sm text-muted-foreground font-medium">
                  {stat.label}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================
// Departments Section
// ============================================
function DepartmentsSection() {
  const departments = [
    {
      name: "BCA",
      fullName: "Bachelor of Computer Applications",
      icon: BookOpen,
      years: ["First Year", "Second Year", "Third Year", "Fourth Year"],
      color: "from-violet-500 to-purple-600",
      subjects: "Data Structures, DBMS, Web Dev, Python, Java",
    },
    {
      name: "BSc IT",
      fullName: "Bachelor of Science in Information Technology",
      icon: GraduationCap,
      years: ["First Year", "Second Year", "Third Year", "Fourth Year"],
      color: "from-blue-500 to-indigo-600",
      subjects: "Networking, OS, Cloud, AI/ML, Cybersecurity",
    },
  ];

  return (
    <section className="relative py-32 overflow-hidden" id="departments">
      <div className="absolute inset-0 gradient-mesh-bg opacity-30" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/10 px-4 py-1.5 text-sm font-medium text-blue-400 mb-6">
            <GraduationCap className="h-3.5 w-3.5" />
            Departments
          </span>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            Two departments, <GradientText gradient="from-blue-500 via-indigo-500 to-violet-500">seamless management</GradientText>
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 max-w-4xl mx-auto">
          {departments.map((dept, index) => (
            <motion.div
              key={dept.name}
              initial={{ opacity: 0, x: index === 0 ? -30 : 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <GlassCard className="h-full p-8">
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${dept.color} shadow-lg mb-6`}
                >
                  <dept.icon className="h-7 w-7 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-foreground mb-1">
                  {dept.name}
                </h3>
                <p className="text-sm text-muted-foreground mb-6">
                  {dept.fullName}
                </p>

                <div className="space-y-3 mb-6">
                  {dept.years.map((year) => (
                    <div
                      key={year}
                      className="flex items-center gap-3 rounded-lg border border-border/50 bg-muted/30 px-4 py-2.5"
                    >
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">{year}</span>
                    </div>
                  ))}
                </div>

                <p className="text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">Key subjects:</span>{" "}
                  {dept.subjects}
                </p>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ============================================
// Role Showcase Section
// ============================================
function RolesSection() {
  const roles = [
    {
      title: "Student Dashboard",
      description:
        "Personal attendance overview, subject-wise tracking, leave requests, and downloadable reports.",
      features: [
        "Attendance Calendar & Heatmap",
        "Subject-wise Progress",
        "Leave Request Management",
        "Download PDF Reports",
        "Real-time Notifications",
        "QR Attendance Status",
      ],
      icon: Users,
      color: "from-emerald-500 to-teal-600",
    },
    {
      title: "Teacher Dashboard",
      description:
        "Efficient attendance marking with bulk actions, search, analytics, and report generation.",
      features: [
        "One-click Attendance Marking",
        "Department → Year → Subject Flow",
        "Bulk Actions & Auto-save",
        "Attendance Heatmaps",
        "Export PDF/Excel/CSV",
        "Student Search & Filter",
      ],
      icon: BookOpen,
      color: "from-blue-500 to-indigo-600",
    },
    {
      title: "Admin Dashboard",
      description:
        "Full control panel with analytics, user management, system monitoring, and security logs.",
      features: [
        "Real-time Analytics",
        "User & Role Management",
        "Department Management",
        "Activity & Audit Logs",
        "System Monitoring",
        "Backup & Restore",
      ],
      icon: Shield,
      color: "from-violet-500 to-purple-600",
    },
  ];

  return (
    <section className="relative py-32 overflow-hidden">
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-4 py-1.5 text-sm font-medium text-emerald-400 mb-6">
            <Users className="h-3.5 w-3.5" />
            Role-Based Access
          </span>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            Tailored dashboards for{" "}
            <GradientText gradient="from-emerald-500 via-teal-500 to-cyan-500">every role</GradientText>
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {roles.map((role, index) => (
            <motion.div
              key={role.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.15 }}
            >
              <GlassCard className="h-full p-8">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${role.color} shadow-lg mb-5`}
                >
                  <role.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2">
                  {role.title}
                </h3>
                <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
                  {role.description}
                </p>
                <ul className="space-y-2.5">
                  {role.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-center gap-2.5 text-sm"
                    >
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                      <span className="text-muted-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ============================================
// CTA Section
// ============================================
function CTASection() {
  return (
    <section className="relative py-32 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl overflow-hidden">
          {/* Gradient Background */}
          <div className="absolute inset-0 bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700" />
          <div className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "radial-gradient(circle at 20% 50%, rgba(255,255,255,0.15) 0%, transparent 50%), radial-gradient(circle at 80% 50%, rgba(255,255,255,0.1) 0%, transparent 50%)",
            }}
          />

          <div className="relative z-10 px-8 py-20 sm:px-16 sm:py-28 text-center">
            <motion.h2
              className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              Ready to modernize your
              <br />
              attendance management?
            </motion.h2>
            <motion.p
              className="mx-auto mt-4 max-w-xl text-lg text-white/70"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
            >
              Join hundreds of educational institutions already using Academy
              Ledger to streamline their attendance processes.
            </motion.p>
            <motion.div
              className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
            >
              <Link
                href="/login"
                className="group inline-flex items-center gap-2 rounded-2xl bg-white px-8 py-4 text-base font-semibold text-violet-700 shadow-2xl shadow-black/10 transition-all hover:bg-gray-50 hover:scale-[1.02] active:scale-[0.98]"
              >
                Start Now — It&apos;s Free
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/10 backdrop-blur-sm px-8 py-4 text-base font-semibold text-white transition-all hover:bg-white/20"
              >
                Contact Us
              </Link>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================
// Main Page
// ============================================
export default function HomePage() {
  return (
    <>
      <HeroSection />
      <FeaturesSection />
      <StatsSection />
      <DepartmentsSection />
      <RolesSection />
      <CTASection />
    </>
  );
}

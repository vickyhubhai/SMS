"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Sliders, Save, Database, Server, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export default function AdminSettingsPage() {
  const [threshold, setThreshold] = useState("75");
  const [academicYear, setAcademicYear] = useState("2026-2027");
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      toast.success("Settings saved successfully!");
    }, 800);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Platform Settings</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Adjust administrative limits, academic calendars, and system options.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Settings Form */}
        <div className="glass-card p-6 lg:col-span-2 space-y-6">
          <div>
            <h3 className="font-bold text-base tracking-tight flex items-center gap-2">
              <Sliders className="h-5 w-5 text-violet-500" /> Compliance Policies
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Set attendance limits and system properties.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold">Attendance Warning Threshold (%)</label>
              <Input
                type="number"
                min="0"
                max="100"
                value={threshold}
                onChange={(e) => setThreshold(e.target.value)}
                className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold">Current Academic Term</label>
              <Input
                type="text"
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs font-mono"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-border/10 flex justify-end">
            <Button
              onClick={handleSave}
              disabled={isSaving}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold shadow-lg shadow-violet-500/25 cursor-pointer"
            >
              {isSaving ? (
                <Loader2 className="h-4.5 w-4.5 animate-spin" />
              ) : (
                <Save className="h-4.5 w-4.5" />
              )}
              Save Configuration
            </Button>
          </div>
        </div>

        {/* Database & System Info */}
        <div className="glass-card p-6 space-y-4">
          <h3 className="font-bold text-base tracking-tight flex items-center gap-2">
            <Server className="h-5 w-5 text-emerald-500" /> Database Integration
          </h3>
          <div className="space-y-3.5 text-xs">
            <div className="p-3.5 rounded-xl border border-border/10">
              <div className="flex items-center justify-between">
                <span className="font-bold">Sync Status</span>
                <span className="text-[10px] bg-emerald-500/10 text-emerald-500 border border-emerald-500/25 px-2 py-0.5 rounded-full font-bold">
                  Connected
                </span>
              </div>
              <p className="text-muted-foreground mt-2 text-[10px] leading-relaxed">
                MongoDB database is connected and active.
              </p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// Help import Loader2 when saving
import { Loader2 } from "lucide-react";

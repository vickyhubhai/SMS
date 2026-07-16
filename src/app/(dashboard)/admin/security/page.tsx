"use client";

import { motion } from "framer-motion";
import { Loader2, ShieldCheck, Terminal, ShieldAlert, Key } from "lucide-react";
import { useActivityLogs } from "@/lib/hooks/use-data";
import { format } from "date-fns";

export default function AdminSecurityPage() {
  const { data: logs, isLoading } = useActivityLogs(30);

  // Filter login actions only (Login, Failed Login, Logout, etc.)
  const securityLogs = logs?.filter((log) =>
    log.action.toLowerCase().includes("login") ||
    log.action.toLowerCase().includes("auth") ||
    log.action.toLowerCase().includes("session")
  ) || [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Security Center</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Track session state logs, authentication occurrences, and system logins.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Rules & Policies */}
        <div className="glass-card p-6 space-y-4 h-fit">
          <h3 className="font-bold text-base tracking-tight flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald-500" /> Active System Profile
          </h3>
          <div className="space-y-3.5 text-xs">
            <div className="p-3.5 rounded-xl border border-border/10">
              <h4 className="font-bold flex items-center gap-1.5"><Key className="h-4 w-4 text-violet-500" /> Session Expiry</h4>
              <p className="text-muted-foreground mt-1 text-[11px] leading-relaxed">
                Tokens automatically renew. Absolute session duration is 7 days.
              </p>
            </div>
            <div className="p-3.5 rounded-xl border border-border/10">
              <h4 className="font-bold flex items-center gap-1.5"><ShieldAlert className="h-4 w-4 text-amber-500" /> Password Hashing</h4>
              <p className="text-muted-foreground mt-1 text-[11px] leading-relaxed">
                All credentials are encrypted server-side using bcrypt rounds.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Authentication Logs */}
        <div className="glass-card p-6 lg:col-span-2 space-y-4">
          <div>
            <h3 className="font-bold text-base tracking-tight flex items-center gap-2">
              <Terminal className="h-5 w-5 text-violet-500" /> Session Authentication Logs
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Live audit stream of login success and failures (past 30 events).
            </p>
          </div>

          <div className="overflow-x-auto w-full">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-border/20 text-muted-foreground font-semibold select-none">
                  <th className="pb-2.5">Time</th>
                  <th className="pb-2.5">User</th>
                  <th className="pb-2.5">Event</th>
                  <th className="pb-2.5">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/10 font-medium">
                {isLoading ? (
                  <tr>
                    <td colSpan={4} className="py-4 text-center">
                      <Loader2 className="h-5 w-5 animate-spin mx-auto text-muted-foreground/50" />
                    </td>
                  </tr>
                ) : securityLogs.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-muted-foreground italic">
                      No security auth events logged yet.
                    </td>
                  </tr>
                ) : (
                  securityLogs.map((log: any) => (
                    <tr key={log.id} className="hover:bg-muted/5 transition-colors">
                      <td className="py-3 font-mono text-muted-foreground">
                        {format(new Date(log.created_at), "HH:mm:ss")}
                      </td>
                      <td className="py-3 font-bold text-foreground">{log.user_name}</td>
                      <td className="py-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[9px] font-bold border uppercase tracking-wider ${
                            log.action.includes("Failed")
                              ? "bg-rose-500/10 border-rose-500/20 text-rose-500"
                              : "bg-emerald-500/10 border-emerald-500/20 text-emerald-500"
                          }`}
                        >
                          {log.action}
                        </span>
                      </td>
                      <td className="py-3 text-muted-foreground truncate max-w-xs">{log.details}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

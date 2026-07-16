"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Loader2, Search, History, Terminal } from "lucide-react";
import { useActivityLogs } from "@/lib/hooks/use-data";
import { Input } from "@/components/ui/input";
import { format } from "date-fns";

export default function AdminLogsPage() {
  const [search, setSearch] = useState("");
  const { data: logs, isLoading } = useActivityLogs(100); // Fetch recent 100 activity logs

  const filteredLogs = logs?.filter((log) => {
    const s = search.toLowerCase();
    return (
      log.user_name.toLowerCase().includes(s) ||
      log.action.toLowerCase().includes(s) ||
      log.details.toLowerCase().includes(s)
    );
  }) || [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">System Audit History</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Audit trails showing administrative modifications, student leave submittals, and security logs.
        </p>
      </div>

      <div className="flex flex-col md:flex-row md:items-center gap-4 bg-card/45 border border-border/20 p-4 rounded-2xl backdrop-blur-md">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search logs by action, username, details..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 border-border/40 rounded-xl bg-background/50 focus-visible:ring-violet-500/20 text-xs"
          />
        </div>
      </div>

      {/* Logs Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border/20 text-muted-foreground font-semibold select-none">
                <th className="p-4">Timestamp</th>
                <th className="p-4">Initiated By</th>
                <th className="p-4">Action Event</th>
                <th className="p-4">Transaction Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/10 font-medium">
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center">
                    <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground/50" />
                  </td>
                </tr>
              ) : filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-muted-foreground italic">
                    No activity logs found.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log: any) => (
                  <tr key={log.id} className="hover:bg-muted/5 transition-colors">
                    <td className="p-4 font-mono text-muted-foreground">
                      {format(new Date(log.created_at), "yyyy-MM-dd HH:mm:ss")}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-1.5">
                        <Terminal className="h-3.5 w-3.5 text-violet-500" />
                        <span className="font-bold text-foreground">{log.user_name || "System"}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-muted text-foreground border border-border/20 uppercase tracking-wide">
                        {log.action}
                      </span>
                    </td>
                    <td className="p-4 text-muted-foreground max-w-lg truncate">{log.details}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}

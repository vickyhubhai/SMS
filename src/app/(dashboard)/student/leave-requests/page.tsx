"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Loader2, Plus, FileText, CheckCircle2, Clock } from "lucide-react";
import { useAuthStore } from "@/lib/store/auth-store";
import { useLeaveRequests, useSubmitLeaveRequest } from "@/lib/hooks/use-data";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

export default function StudentLeaveRequestsPage() {
  const user = useAuthStore((s) => s.user);
  const [createOpen, setCreateOpen] = useState(false);

  // Form states
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [reason, setReason] = useState("");
  const [type, setType] = useState("medical");

  // Queries
  const { data: requests, isLoading } = useLeaveRequests({
    studentId: user?.id,
  });

  const submitMutation = useSubmitLeaveRequest();

  const handleOpenCreate = () => {
    setFromDate("");
    setToDate("");
    setReason("");
    setType("medical");
    setCreateOpen(true);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fromDate || !toDate || !reason || !type) {
      toast.error("Please fill in all fields.");
      return;
    }
    if (!user?.id) {
      toast.error("User session expired. Please login again.");
      return;
    }

    submitMutation.mutate(
      {
        student_id: user.id,
        from_date: fromDate,
        to_date: toDate,
        reason,
        type,
      },
      {
        onSuccess: () => {
          setCreateOpen(false);
        },
      }
    );
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
      case "rejected":
        return "bg-rose-500/10 text-rose-500 border-rose-500/20";
      default:
        return "bg-amber-500/10 text-amber-500 border-amber-500/20";
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground/50" />
      </div>
    );
  }

  const logs = requests || [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Leave Requests</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Track and submit your leave and medical applications.
          </p>
        </div>
        <Button
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold shadow-lg shadow-violet-500/25 cursor-pointer"
        >
          <Plus className="h-4.5 w-4.5" />
          Submit Application
        </Button>
      </div>

      <div className="glass-card p-6">
        <div className="flex items-center gap-2 mb-6">
          <FileText className="h-5 w-5 text-violet-500" />
          <h2 className="font-bold text-lg">Application History</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border/20 text-muted-foreground font-semibold select-none">
                <th className="pb-3">Submitted On</th>
                <th className="pb-3">Leave Type</th>
                <th className="pb-3">Duration</th>
                <th className="pb-3">Reason</th>
                <th className="pb-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/10 font-medium">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-muted-foreground italic">
                    No leave requests found.
                  </td>
                </tr>
              ) : (
                logs.map((row: any) => (
                  <tr key={row.id} className="hover:bg-muted/5 transition-colors">
                    <td className="py-4 font-mono font-semibold">
                      {format(new Date(row.created_at), "MMM dd, yyyy")}
                    </td>
                    <td className="py-4 font-bold capitalize text-foreground">{row.type}</td>
                    <td className="py-4 text-[11px] text-muted-foreground">
                      {format(new Date(row.from_date), "MMM dd")} - {format(new Date(row.to_date), "MMM dd, yyyy")}
                    </td>
                    <td className="py-4 text-muted-foreground max-w-[200px] truncate">
                      {row.reason}
                    </td>
                    <td className="py-4">
                      <Badge
                        variant="secondary"
                        className={`inline-flex items-center uppercase tracking-wider text-[9px] font-bold border rounded-full px-2.5 py-0.5 ${getStatusStyle(
                          row.status
                        )}`}
                      >
                        {row.status}
                      </Badge>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE APPLICATION DIALOG */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-md rounded-2xl border-border/40 bg-card/95 backdrop-blur-xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold">Request Leave</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground mt-1">
              Submit your official leave or medical certificate request.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreate} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold">Leave Type *</label>
              <Select value={type} onValueChange={(val) => setType(val || "medical")}>
                <SelectTrigger className="rounded-xl border-border/40 bg-background/50 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-border/40">
                  <SelectItem value="medical">Medical Leave</SelectItem>
                  <SelectItem value="personal">Personal Leave</SelectItem>
                  <SelectItem value="official">Official College Duty</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Start Date *</label>
                <Input
                  type="date"
                  required
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold">End Date *</label>
                <Input
                  type="date"
                  required
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs font-mono"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold">Reason *</label>
              <Textarea
                required
                placeholder="Explain the reason for leave request..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs"
              />
            </div>

            <DialogFooter className="mt-4 gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setCreateOpen(false)}
                className="rounded-xl text-xs font-semibold cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={submitMutation.isPending}
                className="rounded-xl text-xs font-semibold bg-violet-600 hover:bg-violet-500 text-white cursor-pointer"
              >
                {submitMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Submit Request
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}

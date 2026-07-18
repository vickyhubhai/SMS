"use client";

import { motion } from "framer-motion";
import { Loader2, Bell, CheckCircle2 } from "lucide-react";
import { useAuthStore } from "@/lib/store/auth-store";
import { useNotifications, useMarkNotificationRead } from "@/lib/hooks/use-data";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export default function StudentNotificationsPage() {
  const user = useAuthStore((s) => s.user);

  // Queries
  const { data: notifications, isLoading } = useNotifications(user?.id);
  const markRead = useMarkNotificationRead();

  if (isLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground/50" />
      </div>
    );
  }

  const list = notifications || [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Notifications</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          System alerts and updates from your instructors.
        </p>
      </div>

      <div className="glass-card p-6">
        {list.length === 0 ? (
          <div className="text-center py-12 flex flex-col items-center justify-center">
            <div className="h-16 w-16 rounded-full bg-violet-500/10 flex items-center justify-center mb-4">
              <Bell className="h-8 w-8 text-violet-500" />
            </div>
            <h2 className="font-bold text-xl">All Caught Up!</h2>
            <p className="text-muted-foreground mt-2 max-w-sm text-xs">
              You don&apos;t have any unread notifications or alerts at this time.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border/10">
            {list.map((n) => (
              <div
                key={n.id}
                className={cn(
                  "py-4 flex items-start justify-between gap-4 transition-colors",
                  !n.is_read && "bg-violet-500/[0.02]"
                )}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-foreground">{n.title}</span>
                    {!n.is_read && (
                      <span className="h-1.5 w-1.5 rounded-full bg-violet-600" />
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {n.message}
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    {new Date(n.created_at).toLocaleString()}
                  </p>
                </div>
                {!n.is_read && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => markRead.mutate(n.id)}
                    className="h-7 w-7 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}

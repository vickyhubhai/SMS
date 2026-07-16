"use client";

import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { FileQuestion, Inbox, Search, Users } from "lucide-react";

type EmptyStateVariant = "no-data" | "no-results" | "no-students" | "error";

interface EmptyStateProps {
  variant?: EmptyStateVariant;
  title?: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

const variants: Record<
  EmptyStateVariant,
  { icon: React.ElementType; defaultTitle: string; defaultDescription: string }
> = {
  "no-data": {
    icon: Inbox,
    defaultTitle: "No data yet",
    defaultDescription: "Data will appear here once it's available.",
  },
  "no-results": {
    icon: Search,
    defaultTitle: "No results found",
    defaultDescription: "Try adjusting your search or filters.",
  },
  "no-students": {
    icon: Users,
    defaultTitle: "No students found",
    defaultDescription: "Students will appear here once added.",
  },
  error: {
    icon: FileQuestion,
    defaultTitle: "Something went wrong",
    defaultDescription: "An unexpected error occurred. Please try again.",
  },
};

export function EmptyState({
  variant = "no-data",
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  const config = variants[variant];
  const Icon = config.icon;

  return (
    <motion.div
      className={cn(
        "flex flex-col items-center justify-center py-16 px-4 text-center",
        className
      )}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <motion.div
        className="flex h-20 w-20 items-center justify-center rounded-2xl bg-muted/50 mb-6"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
      >
        <Icon className="h-10 w-10 text-muted-foreground/60" />
      </motion.div>
      <h3 className="text-lg font-semibold text-foreground mb-2">
        {title || config.defaultTitle}
      </h3>
      <p className="text-sm text-muted-foreground max-w-md mb-6">
        {description || config.defaultDescription}
      </p>
      {action && <div>{action}</div>}
    </motion.div>
  );
}

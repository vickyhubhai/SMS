"use client";

import { cn } from "@/lib/utils";
import { motion, type HTMLMotionProps } from "framer-motion";

interface GlassCardProps extends HTMLMotionProps<"div"> {
  children: React.ReactNode;
  className?: string;
  hoverEffect?: boolean;
  glowColor?: string;
}

export function GlassCard({
  children,
  className,
  hoverEffect = true,
  glowColor,
  ...props
}: GlassCardProps) {
  return (
    <motion.div
      className={cn(
        "glass-card p-6",
        hoverEffect && "cursor-pointer",
        className
      )}
      style={
        glowColor
          ? ({
              "--glow-color": glowColor,
            } as React.CSSProperties)
          : undefined
      }
      whileHover={
        hoverEffect
          ? { y: -4, transition: { duration: 0.2 } }
          : undefined
      }
      {...props}
    >
      {children}
    </motion.div>
  );
}

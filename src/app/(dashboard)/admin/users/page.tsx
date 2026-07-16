"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Loader2,
  Search,
  UserCheck,
  UserX,
  Mail,
  Shield,
  ShieldAlert,
  GraduationCap,
} from "lucide-react";
import { useProfiles } from "@/lib/hooks/use-data";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

export default function AdminUsersPage() {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");

  const { data: users, isLoading } = useProfiles({
    role: roleFilter === "ALL" ? undefined : roleFilter,
    search: search || undefined,
  });

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "admin":
        return <Shield className="h-3 w-3 mr-1 text-violet-500" />;
      case "teacher":
        return <ShieldAlert className="h-3 w-3 mr-1 text-amber-500" />;
      default:
        return <GraduationCap className="h-3.5 w-3.5 mr-1 text-blue-500" />;
    }
  };

  const getRoleStyle = (role: string) => {
    switch (role) {
      case "admin":
        return "bg-violet-500/10 text-violet-500 border-violet-500/20";
      case "teacher":
        return "bg-amber-500/10 text-amber-500 border-amber-500/20";
      default:
        return "bg-blue-500/10 text-blue-500 border-blue-500/20";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Access Control (IAM)</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Overview of registered system logins, assigned roles, and login statuses.
        </p>
      </div>

      <div className="flex flex-col md:flex-row md:items-center gap-4 bg-card/45 border border-border/20 p-4 rounded-2xl backdrop-blur-md">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search user profile name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 border-border/40 rounded-xl bg-background/50 focus-visible:ring-violet-500/20 text-xs"
          />
        </div>

        <div className="flex items-center gap-3">
          <Select value={roleFilter} onValueChange={(val) => setRoleFilter(val || "ALL")}>
            <SelectTrigger className="w-[140px] border-border/40 rounded-xl bg-background/50 text-xs">
              <SelectValue placeholder="All Roles" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-border/40">
              <SelectItem value="ALL">All Roles</SelectItem>
              <SelectItem value="admin">Admin</SelectItem>
              <SelectItem value="teacher">Teacher</SelectItem>
              <SelectItem value="student">Student</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Users profiles grid */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border/20 text-muted-foreground font-semibold select-none">
                <th className="p-4">Account ID</th>
                <th className="p-4">Profile Name</th>
                <th className="p-4">System Role</th>
                <th className="p-4">Registered Email</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/10 font-medium">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center">
                    <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground/50" />
                  </td>
                </tr>
              ) : !users || users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-muted-foreground italic">
                    No users found matching current filters.
                  </td>
                </tr>
              ) : (
                users.map((profile: any) => (
                  <tr key={profile.id} className="hover:bg-muted/5 transition-colors">
                    <td className="p-4 font-mono text-muted-foreground">{profile.id}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div className="h-6 w-6 rounded-full bg-muted/80 text-foreground flex items-center justify-center font-bold text-[9px] uppercase">
                          {profile.name.charAt(0)}
                        </div>
                        <span className="font-bold text-foreground">{profile.name}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <Badge
                        variant="secondary"
                        className={`inline-flex items-center uppercase tracking-wider text-[9px] font-bold border rounded-full px-2.5 py-0.5 ${getRoleStyle(
                          profile.role
                        )}`}
                      >
                        {getRoleIcon(profile.role)}
                        {profile.role}
                      </Badge>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-1.5 text-muted-foreground font-semibold">
                        <Mail className="h-3.5 w-3.5 shrink-0" />
                        <span>{profile.email}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      {profile.is_active ? (
                        <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 text-[9px] font-bold">
                          <UserCheck className="h-3 w-3 mr-1" /> Active
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="bg-rose-500/10 text-rose-500 border-rose-500/20 text-[9px] font-bold">
                          <UserX className="h-3 w-3 mr-1" /> Inactive
                        </Badge>
                      )}
                    </td>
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

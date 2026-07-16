"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Loader2, User, Mail, Building, Phone, Calendar as CalendarIcon, Shield, FileText, Save } from "lucide-react";
import { useAuthStore } from "@/lib/store/auth-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export default function StudentProfilePage() {
  const user = useAuthStore((s) => s.user);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<any>(null);

  // Form states
  const [phone, setPhone] = useState("");
  const [guardianName, setGuardianName] = useState("");
  const [guardianPhone, setGuardianPhone] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    async function fetchProfile() {
      if (!user?.id) return;
      try {
        setLoading(true);
        const response = await fetch(`/api/students/${user.id}`);
        if (!response.ok) {
          throw new Error("Failed to load student profile");
        }
        const data = await response.json();
        setProfile(data);

        // Prepopulate form
        setPhone(data?.phone || "");
        setGuardianName(data?.guardian_name || "");
        setGuardianPhone(data?.guardian_phone || "");
      } catch (error) {
        console.error("Error fetching profile:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchProfile();
  }, [user]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) return;

    setIsSaving(true);
    try {
      const response = await fetch(`/api/students/${user.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone,
          guardian_name: guardianName,
          guardian_phone: guardianPhone,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update profile details.");
      }

      toast.success("Profile details updated successfully!");
    } catch (e: any) {
      toast.error(e.message || "Failed to update profile details.");
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground/50" />
      </div>
    );
  }

  const name = profile?.profiles?.name || user?.name || "Student";
  const email = profile?.profiles?.email || user?.email || "";
  const role = profile?.profiles?.role || "student";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">My Profile</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          View your academic and personal information.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Card: Summary */}
        <div className="glass-card p-6 flex flex-col items-center text-center">
          <div className="h-24 w-24 rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-white font-bold text-3xl shadow-xl shadow-violet-500/20 mb-4">
            {name.charAt(0) || <User />}
          </div>
          <h2 className="text-2xl font-bold">{name}</h2>
          <p className="text-muted-foreground text-xs flex items-center gap-1.5 mt-1">
            <Mail className="h-3.5 w-3.5" />
            {email}
          </p>
          <span className="mt-4 px-3 py-1 rounded-full text-[10px] font-bold bg-violet-500/10 text-violet-500 border border-violet-500/20 uppercase tracking-wider">
            {role}
          </span>
        </div>

        {/* Right Tab: Personal & Academic details */}
        <div className="glass-card p-6 md:col-span-2 space-y-6">
          <div>
            <h3 className="font-bold text-lg border-b border-border/10 pb-2">Academic Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-4">
              <div>
                <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider mb-1 flex items-center gap-1.5">
                  <Building className="h-3.5 w-3.5" /> Department
                </p>
                <p className="font-medium text-xs">{profile?.department || "Unassigned"}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider mb-1 flex items-center gap-1.5">
                  <CalendarIcon className="h-3.5 w-3.5" /> Academic Year
                </p>
                <p className="font-medium text-xs">{profile?.academic_year || "Unassigned"}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider mb-1 flex items-center gap-1.5">
                  <Shield className="h-3.5 w-3.5" /> Enrollment No.
                </p>
                <p className="font-medium text-xs font-mono">{profile?.enrollment_number || "Pending"}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider mb-1 flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5" /> Roll No.
                </p>
                <p className="font-medium text-xs font-mono">{profile?.roll_number || "Pending"}</p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-bold text-lg border-b border-border/10 pb-2">Edit Contact Details</h3>
            <form onSubmit={handleUpdateProfile} className="space-y-4 mt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Personal Phone</label>
                  <Input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs"
                    placeholder="e.g. +91 9876543210"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Guardian Name</label>
                  <Input
                    type="text"
                    value={guardianName}
                    onChange={(e) => setGuardianName(e.target.value)}
                    className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs"
                    placeholder="Parent or guardian full name"
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs font-semibold">Guardian Phone</label>
                  <Input
                    type="text"
                    value={guardianPhone}
                    onChange={(e) => setGuardianPhone(e.target.value)}
                    className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs"
                    placeholder="Guardian phone number"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <Button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold shadow-lg shadow-violet-500/25 cursor-pointer"
                >
                  {isSaving ? (
                    <Loader2 className="h-4.5 w-4.5 animate-spin" />
                  ) : (
                    <Save className="h-4.5 w-4.5" />
                  )}
                  Update Contact Info
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

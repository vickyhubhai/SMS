"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Copy,
  Check,
  Printer,
  Download,
  User,
  BookOpen,
  GraduationCap,
  Building,
  Mail,
  Calendar,
  Layers,
  Sparkles,
  RefreshCw,
  Award,
  ShieldCheck,
  IdCard,
  X,
  FileSpreadsheet,
  UploadCloud,
  Loader2,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { toast } from "sonner";

interface StudentProfile {
  _id: string;
  id: string;
  enrollment_number: string;
  roll_number: string;
  department: string;
  department_name?: string;
  course: string;
  course_code?: string;
  academic_year: string;
  semester: string;
  section: string;
  batch: string;
  email: string;
  accountStatus?: string;
  join_date?: string;
  profiles?: {
    name: string;
    email: string;
    avatar?: string;
    is_active?: boolean;
  } | null;
}

interface StudentProfileViewProps {
  initialEnrollment?: string;
}

export function StudentProfileView({ initialEnrollment = "" }: StudentProfileViewProps) {
  const [searchQuery, setSearchQuery] = useState(initialEnrollment);
  const [selectedStudent, setSelectedStudent] = useState<StudentProfile | null>(null);
  const [searchResults, setSearchResults] = useState<StudentProfile[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);

  // Import Modal state
  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState("");
  const [isImporting, setIsImporting] = useState(false);

  // Fetch initial or searched student
  const fetchStudentData = async (query: string) => {
    if (!query.trim()) return;
    setIsLoading(true);
    try {
      const res = await fetch(`/api/students/search?q=${encodeURIComponent(query.trim())}`);
      const data = await res.json();

      if (data.success && data.data && data.data.length > 0) {
        setSelectedStudent(data.data[0]);
        setSearchResults(data.data);
      } else {
        setSelectedStudent(null);
        setSearchResults([]);
      }
    } catch (error) {
      console.error("Error fetching student profile:", error);
      toast.error("Failed to load student profile");
      setSelectedStudent(null);
    } finally {
      setIsLoading(false);
    }
  };

  // Live search suggestions
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (searchQuery.trim().length >= 1) {
        setIsSearching(true);
        try {
          const res = await fetch(`/api/students/search?q=${encodeURIComponent(searchQuery.trim())}`);
          const data = await res.json();
          if (data.success && data.data) {
            setSearchResults(data.data);
            setIsDropdownOpen(true);
          }
        } catch (e) {
          console.error(e);
        } finally {
          setIsSearching(false);
        }
      } else {
        setSearchResults([]);
        setIsDropdownOpen(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Load default top student on mount if none selected
  useEffect(() => {
    async function loadDefault() {
      setIsLoading(true);
      try {
        const res = await fetch("/api/students/search?q=");
        const data = await res.json();
        if (data.success && data.data && data.data.length > 0) {
          setSelectedStudent(data.data[0]);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    }
    loadDefault();
  }, []);

  const handleCopyEnrollment = () => {
    if (!selectedStudent?.enrollment_number) return;
    navigator.clipboard.writeText(selectedStudent.enrollment_number);
    setCopied(true);
    toast.success(`Copied ${selectedStudent.enrollment_number} to clipboard!`);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = () => {
    toast.info("Opening print dialog. Select 'Save as PDF' to download.", { duration: 4000 });
    setTimeout(() => {
      window.print();
    }, 300);
  };

  const generateInitials = (name: string) => {
    if (!name) return "ST";
    const parts = name.trim().split(" ");
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return parts[0].substring(0, 2).toUpperCase();
  };

  const getGradientByName = (name: string) => {
    const gradients = [
      "from-blue-600 to-indigo-600",
      "from-emerald-600 to-teal-600",
      "from-violet-600 to-purple-600",
      "from-amber-600 to-orange-600",
      "from-rose-600 to-pink-600",
      "from-cyan-600 to-blue-600",
    ];
    let charCodeSum = 0;
    for (let i = 0; i < name.length; i++) {
      charCodeSum += name.charCodeAt(i);
    }
    return gradients[charCodeSum % gradients.length];
  };

  // Import dataset handler
  const handleDatasetImport = async () => {
    if (!importText.trim()) {
      toast.error("Please paste the student dataset before importing.");
      return;
    }

    setIsImporting(true);
    try {
      // Parse input lines (SrNo Enrollment Name or Enrollment Name)
      const lines = importText.trim().split("\n");
      const parsedStudents = [];

      for (const line of lines) {
        const cleaned = line.trim();
        if (!cleaned) continue;

        // Split by tabs or multiple spaces
        const tokens = cleaned.split(/\t+|\s{2,}/);
        if (tokens.length >= 3) {
          // Format: SrNo, Enrollment, Name
          parsedStudents.push({
            enrollment_number: tokens[1].trim(),
            name: tokens[2].trim(),
          });
        } else if (tokens.length === 2) {
          // Format: Enrollment, Name
          parsedStudents.push({
            enrollment_number: tokens[0].trim(),
            name: tokens[1].trim(),
          });
        } else {
          // Fallback regex match for "1 24BSCITG001 MILAP NARESHBHAI CHAVADA"
          const match = cleaned.match(/^\d+\s+([A-Z0-9]+)\s+(.+)$/i);
          if (match) {
            parsedStudents.push({
              enrollment_number: match[1].trim(),
              name: match[2].trim(),
            });
          }
        }
      }

      if (parsedStudents.length === 0) {
        toast.error("Could not parse any valid student records from the provided text.");
        setIsImporting(false);
        return;
      }

      const res = await fetch("/api/students/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          students: parsedStudents,
          clearExisting: true,
        }),
      });

      const data = await res.json();
      if (data.success) {
        toast.success(`Successfully imported ${data.importedCount} BSc IT students!`);
        setImportOpen(false);
        setImportText("");
        // Refresh default view
        fetchStudentData(parsedStudents[0].enrollment_number);
      } else {
        toast.error(data.error || "Failed to import dataset.");
      }
    } catch (err: any) {
      toast.error(err.message || "An error occurred during import.");
    } finally {
      setIsImporting(false);
    }
  };

  const handleClearAllStudents = async () => {
    if (!confirm("Are you sure you want to delete ALL existing student records from the database?")) {
      return;
    }

    try {
      setIsLoading(true);
      const res = await fetch("/api/students", { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        toast.success(data.message || "All student records cleared.");
        setSelectedStudent(null);
        setSearchResults([]);
      } else {
        toast.error(data.error || "Failed to clear student records.");
      }
    } catch (e: any) {
      toast.error(e.message || "Failed to clear students.");
    } finally {
      setIsLoading(false);
    }
  };

  const studentName = selectedStudent?.profiles?.name || "Student Name";
  const avatarGradient = getGradientByName(studentName);
  const initials = generateInitials(studentName);

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12 print:p-0 print:max-w-none print:bg-white">
      {/* Hide controls on print */}
      <div className="print:hidden space-y-6">
        {/* Header Title & Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-blue-950/40 via-background to-slate-900/40 p-6 rounded-2xl border border-blue-500/20 shadow-xl backdrop-blur-md">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
                <IdCard className="h-6 w-6" />
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                Student Profile
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 pl-11">
              Search and view official B.Sc. IT student academic credentials and identity cards.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setImportOpen(!importOpen)}
              className="gap-1.5 border-blue-500/30 hover:bg-blue-500/10 text-blue-300"
            >
              <UploadCloud className="h-4 w-4" />
              Import Dataset
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handleClearAllStudents}
              className="gap-1.5 border-red-500/30 hover:bg-red-500/10 text-red-400"
            >
              <Trash2 className="h-4 w-4" />
              Clear DB
            </Button>
          </div>
        </div>

        {/* Dataset Import Collapsible Dialog/Card */}
        <AnimatePresence>
          {importOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <Card className="border-blue-500/30 bg-slate-900/90 shadow-2xl">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center justify-between text-blue-400">
                    <span className="flex items-center gap-2">
                      <FileSpreadsheet className="h-5 w-5" />
                      Import BSc IT Dataset
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setImportOpen(false)}
                      className="h-8 w-8 p-0"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </CardTitle>
                  <CardDescription>
                    Paste student records (Sr No, Enrollment Number, Full Name). Existing student records will be replaced.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <textarea
                    rows={6}
                    value={importText}
                    onChange={(e) => setImportText(e.target.value)}
                    placeholder="1    24BSCITG001    MILAP NARESHBHAI CHAVADA&#10;2    24BSCITG002    GAURAVKUMAR RAMESHBHAI CHAUHAN"
                    className="w-full p-3 font-mono text-xs bg-slate-950 border border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-200"
                  />
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setImportOpen(false)}
                      disabled={isImporting}
                    >
                      Cancel
                    </Button>
                    <Button
                      size="sm"
                      onClick={handleDatasetImport}
                      disabled={isImporting}
                      className="bg-blue-600 hover:bg-blue-500 text-white gap-2"
                    >
                      {isImporting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Importing...
                        </>
                      ) : (
                        <>
                          <UploadCloud className="h-4 w-4" />
                          Process & Import Dataset
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Search Bar Section */}
        <div className="relative z-20">
          <div className="relative flex items-center">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-blue-400" />
            <Input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  fetchStudentData(searchQuery);
                  setIsDropdownOpen(false);
                }
              }}
              placeholder="Search student by Enrollment Number (e.g. 24BSCITG001) or Full Name..."
              className="pl-12 pr-12 h-14 text-base sm:text-lg bg-slate-900/80 border-slate-700/80 rounded-2xl shadow-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 text-white placeholder:text-slate-500"
            />
            {searchQuery && (
              <button
                onClick={() => {
                  setSearchQuery("");
                  setSearchResults([]);
                  setIsDropdownOpen(false);
                }}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* Search Results Dropdown */}
          <AnimatePresence>
            {isDropdownOpen && searchResults.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute left-0 right-0 mt-2 bg-slate-900/95 border border-slate-700/80 rounded-2xl shadow-2xl max-h-72 overflow-y-auto z-50 backdrop-blur-xl divide-y divide-slate-800"
              >
                {searchResults.map((student) => {
                  const sName = student.profiles?.name || "Unknown";
                  return (
                    <div
                      key={student.id || student._id}
                      onClick={() => {
                        setSelectedStudent(student);
                        setSearchQuery(student.enrollment_number);
                        setIsDropdownOpen(false);
                      }}
                      className="p-3.5 flex items-center justify-between hover:bg-blue-600/10 cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`h-10 w-10 rounded-full bg-gradient-to-tr ${getGradientByName(
                            sName
                          )} flex items-center justify-center text-white font-bold text-sm shadow-md`}
                        >
                          {generateInitials(sName)}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-100 text-sm">{sName}</p>
                          <p className="text-xs text-blue-400 font-mono">
                            {student.enrollment_number}
                          </p>
                        </div>
                      </div>
                      <Badge variant="outline" className="text-xs border-blue-500/30 text-blue-300">
                        {student.course || "B.Sc. IT"}
                      </Badge>
                    </div>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Main Profile Card Content */}
      {isLoading ? (
        <Card className="p-8 border-slate-800 bg-slate-900/50 space-y-6 animate-pulse">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="h-28 w-28 rounded-full bg-slate-800" />
            <div className="space-y-3 text-center sm:text-left flex-1">
              <div className="h-8 w-48 bg-slate-800 rounded-lg mx-auto sm:mx-0" />
              <div className="h-5 w-32 bg-slate-800 rounded-lg mx-auto sm:mx-0" />
              <div className="h-4 w-64 bg-slate-800 rounded-lg mx-auto sm:mx-0" />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-6 border-t border-slate-800">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-16 bg-slate-800/60 rounded-xl" />
            ))}
          </div>
        </Card>
      ) : selectedStudent ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          ref={printRef}
          className="print-container"
        >
          <Card className="border-slate-700/60 bg-slate-900/90 shadow-2xl overflow-hidden backdrop-blur-xl relative print:shadow-none print:border-slate-300 print:bg-white print:text-slate-900">
            {/* Top Decorative Gradient Line */}
            <div className="h-2 w-full bg-gradient-to-r from-blue-500 via-indigo-500 to-teal-400 print:hidden" />

            <CardContent className="p-6 sm:p-8 space-y-8">
              {/* Header Section: Avatar, Name, Main Badges & Print Actions */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-800 print:border-slate-200">
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
                  {/* Generated Initials Avatar with Glow Effect */}
                  <div className="relative group">
                    <div
                      className={`absolute -inset-1 rounded-full bg-gradient-to-r ${avatarGradient} blur-sm opacity-70 group-hover:opacity-100 transition duration-500 print:hidden`}
                    />
                    <div
                      className={`relative h-28 w-28 sm:h-32 sm:w-32 rounded-full bg-gradient-to-br ${avatarGradient} flex items-center justify-center text-white font-extrabold text-3xl sm:text-4xl shadow-2xl border-4 border-slate-950 print:border-slate-300 print:shadow-none`}
                    >
                      {initials}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                      <Badge className="bg-blue-600/20 text-blue-400 border-blue-500/30 text-xs px-2.5 py-0.5 font-semibold">
                        B.Sc. IT Student
                      </Badge>
                      <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 text-xs px-2.5 py-0.5 font-semibold flex items-center gap-1">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        {selectedStudent.accountStatus || "ACTIVE"}
                      </Badge>
                    </div>

                    <h2 className="text-2xl sm:text-3xl font-extrabold text-white print:text-slate-900 tracking-tight">
                      {studentName}
                    </h2>

                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 text-slate-400 print:text-slate-600 text-sm">
                      <span className="flex items-center gap-1.5 font-mono bg-slate-950/60 print:bg-slate-100 px-3 py-1 rounded-lg border border-slate-800 print:border-slate-300">
                        <IdCard className="h-4 w-4 text-blue-400 print:text-blue-600" />
                        ID: <span className="text-white print:text-slate-900 font-semibold">{selectedStudent.id}</span>
                      </span>

                      <span className="flex items-center gap-1.5 font-mono bg-blue-950/40 print:bg-slate-100 px-3 py-1 rounded-lg border border-blue-500/30 print:border-slate-300 text-blue-300 print:text-slate-900">
                        Enrollment: <span className="font-bold">{selectedStudent.enrollment_number}</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Profile Action Buttons */}
                <div className="flex flex-wrap sm:flex-nowrap items-center justify-center gap-2 print:hidden">
                  <Button
                    onClick={handleCopyEnrollment}
                    variant="outline"
                    size="sm"
                    className="gap-2 border-slate-700 hover:bg-slate-800 text-slate-200"
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4 text-emerald-400" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4 text-blue-400" />
                        Copy Enrollment
                      </>
                    )}
                  </Button>

                  <Button
                    onClick={handlePrint}
                    variant="outline"
                    size="sm"
                    className="gap-2 border-slate-700 hover:bg-slate-800 text-slate-200"
                  >
                    <Printer className="h-4 w-4 text-indigo-400" />
                    Print
                  </Button>

                  <Button
                    onClick={handleDownloadPDF}
                    size="sm"
                    className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-lg shadow-blue-600/20"
                  >
                    <Download className="h-4 w-4" />
                    Download PDF
                  </Button>
                </div>
              </div>

              {/* Grid of Key Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* 1. Full Name */}
                <div className="p-4 rounded-xl bg-slate-950/50 print:bg-slate-50 border border-slate-800/80 print:border-slate-200 flex items-start gap-3.5">
                  <span className="p-2.5 rounded-lg bg-blue-500/10 text-blue-400 print:text-blue-600 border border-blue-500/20">
                    <User className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs uppercase tracking-wider font-semibold text-slate-400 print:text-slate-500">
                      Full Name
                    </p>
                    <p className="text-base font-bold text-white print:text-slate-900 mt-0.5">
                      {studentName}
                    </p>
                  </div>
                </div>

                {/* 2. Enrollment Number */}
                <div className="p-4 rounded-xl bg-slate-950/50 print:bg-slate-50 border border-slate-800/80 print:border-slate-200 flex items-start gap-3.5">
                  <span className="p-2.5 rounded-lg bg-indigo-500/10 text-indigo-400 print:text-indigo-600 border border-indigo-500/20">
                    <IdCard className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs uppercase tracking-wider font-semibold text-slate-400 print:text-slate-500">
                      Enrollment Number
                    </p>
                    <p className="text-base font-bold text-indigo-300 print:text-indigo-900 font-mono mt-0.5">
                      {selectedStudent.enrollment_number}
                    </p>
                  </div>
                </div>

                {/* 3. Course */}
                <div className="p-4 rounded-xl bg-slate-950/50 print:bg-slate-50 border border-slate-800/80 print:border-slate-200 flex items-start gap-3.5">
                  <span className="p-2.5 rounded-lg bg-teal-500/10 text-teal-400 print:text-teal-600 border border-teal-500/20">
                    <GraduationCap className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs uppercase tracking-wider font-semibold text-slate-400 print:text-slate-500">
                      Degree / Course
                    </p>
                    <p className="text-base font-bold text-white print:text-slate-900 mt-0.5">
                      Bachelor of Science in Information Technology (B.Sc. IT)
                    </p>
                  </div>
                </div>

                {/* 4. Student ID */}
                <div className="p-4 rounded-xl bg-slate-950/50 print:bg-slate-50 border border-slate-800/80 print:border-slate-200 flex items-start gap-3.5">
                  <span className="p-2.5 rounded-lg bg-amber-500/10 text-amber-400 print:text-amber-600 border border-amber-500/20">
                    <Award className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs uppercase tracking-wider font-semibold text-slate-400 print:text-slate-500">
                      Student System ID
                    </p>
                    <p className="text-base font-bold text-amber-300 print:text-amber-900 font-mono mt-0.5">
                      {selectedStudent.id}
                    </p>
                  </div>
                </div>

                {/* 5. Department */}
                <div className="p-4 rounded-xl bg-slate-950/50 print:bg-slate-50 border border-slate-800/80 print:border-slate-200 flex items-start gap-3.5">
                  <span className="p-2.5 rounded-lg bg-purple-500/10 text-purple-400 print:text-purple-600 border border-purple-500/20">
                    <Building className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs uppercase tracking-wider font-semibold text-slate-400 print:text-slate-500">
                      Department
                    </p>
                    <p className="text-base font-bold text-white print:text-slate-900 mt-0.5">
                      {selectedStudent.department_name || "Department of Information Technology"}
                    </p>
                  </div>
                </div>

                {/* 6. Academic Year & Semester */}
                <div className="p-4 rounded-xl bg-slate-950/50 print:bg-slate-50 border border-slate-800/80 print:border-slate-200 flex items-start gap-3.5">
                  <span className="p-2.5 rounded-lg bg-rose-500/10 text-rose-400 print:text-rose-600 border border-rose-500/20">
                    <Calendar className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs uppercase tracking-wider font-semibold text-slate-400 print:text-slate-500">
                      Academic Year & Semester
                    </p>
                    <p className="text-base font-bold text-white print:text-slate-900 mt-0.5">
                      {selectedStudent.academic_year || "First Year"} - {selectedStudent.semester || "Semester 1"}
                    </p>
                  </div>
                </div>

                {/* 7. Section & Batch */}
                <div className="p-4 rounded-xl bg-slate-950/50 print:bg-slate-50 border border-slate-800/80 print:border-slate-200 flex items-start gap-3.5">
                  <span className="p-2.5 rounded-lg bg-cyan-500/10 text-cyan-400 print:text-cyan-600 border border-cyan-500/20">
                    <Layers className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs uppercase tracking-wider font-semibold text-slate-400 print:text-slate-500">
                      Section & Batch
                    </p>
                    <p className="text-base font-bold text-white print:text-slate-900 mt-0.5">
                      Section {selectedStudent.section || "A"} ({selectedStudent.batch || "Batch 1"})
                    </p>
                  </div>
                </div>

                {/* 8. Email Address */}
                <div className="p-4 rounded-xl bg-slate-950/50 print:bg-slate-50 border border-slate-800/80 print:border-slate-200 flex items-start gap-3.5">
                  <span className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-400 print:text-emerald-600 border border-emerald-500/20">
                    <Mail className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs uppercase tracking-wider font-semibold text-slate-400 print:text-slate-500">
                      Official Student Email
                    </p>
                    <p className="text-base font-bold text-emerald-300 print:text-slate-900 font-mono mt-0.5 truncate">
                      {selectedStudent.email}
                    </p>
                  </div>
                </div>
              </div>

              {/* Official Seal / Signature Bar for Print */}
              <div className="hidden print:flex justify-between items-end pt-12 border-t border-slate-300 text-xs text-slate-600">
                <div>
                  <p className="font-semibold text-slate-800">Academy Ledger System</p>
                  <p>Verified Student Identity Card</p>
                  <p className="text-[10px] text-slate-500 mt-1">
                    Generated on: {new Date().toLocaleDateString()}
                  </p>
                </div>
                <div className="text-center">
                  <div className="h-10 border-b border-dashed border-slate-400 w-36 mb-1" />
                  <p className="font-semibold text-slate-800">Authorized Signature</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ) : (
        /* Empty State */
        <Card className="p-12 text-center border-slate-800 bg-slate-900/40 space-y-4">
          <div className="mx-auto h-16 w-16 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-400">
            <User className="h-8 w-8" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">No Student Profile Found</h3>
            <p className="text-sm text-slate-400 mt-1">
              {searchQuery
                ? `No student matching "${searchQuery}" was found.`
                : "Please search by Enrollment Number or Student Name above."}
            </p>
          </div>
          {searchQuery && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearchQuery("");
                fetchStudentData("");
              }}
              className="border-slate-700 text-slate-300"
            >
              Clear Search Query
            </Button>
          )}
        </Card>
      )}
    </div>
  );
}

const { MongoClient } = require("mongodb");
const fs = require("fs");
const bcrypt = require("bcryptjs");

// Load .env.local
const envContent = fs.readFileSync(".env.local", "utf-8");
const env = {};
envContent.split("\n").forEach((line) => {
  const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
  if (match) {
    const key = match[1];
    let value = match[2] || "";
    if (value.startsWith('"') && value.endsWith('"')) {
      value = value.slice(1, -1);
    }
    env[key] = value.trim();
  }
});

const uri = env.MONGODB_URI;
if (!uri) {
  console.error("Missing MONGODB_URI in .env.local");
  process.exit(1);
}

// Prepare Data
const defaultPassword = "terrorbhai";
const hashedPassword = bcrypt.hashSync(defaultPassword, 10);

const profiles = [
  {
    id: "usr_admin",
    email: "pandeyvicky185@gmail.com",
    password_hash: hashedPassword,
    name: "Vicky Pandey",
    role: "admin",
    is_active: true,
    created_at: new Date(),
    updated_at: new Date()
  },
  {
    id: "usr_teacher",
    email: "teacher@academy-ledger.edu",
    password_hash: hashedPassword,
    name: "Prof. Rajesh Sharma",
    role: "teacher",
    is_active: true,
    created_at: new Date(),
    updated_at: new Date()
  },
  {
    id: "usr_student",
    email: "student@academy-ledger.edu",
    password_hash: hashedPassword,
    name: "Amit Verma",
    role: "student",
    is_active: true,
    created_at: new Date(),
    updated_at: new Date()
  },
  {
    id: "usr_student2",
    email: "rahul@academy-ledger.edu",
    password_hash: hashedPassword,
    name: "Rahul Sen",
    role: "student",
    is_active: true,
    created_at: new Date(),
    updated_at: new Date()
  },
  {
    id: "usr_student3",
    email: "kriti@academy-ledger.edu",
    password_hash: hashedPassword,
    name: "Kriti Sharma",
    role: "student",
    is_active: true,
    created_at: new Date(),
    updated_at: new Date()
  },
  {
    id: "usr_student4",
    email: "rohan@academy-ledger.edu",
    password_hash: hashedPassword,
    name: "Rohan Das",
    role: "student",
    is_active: true,
    created_at: new Date(),
    updated_at: new Date()
  }
];

const students = [
  { id: "usr_student", enrollment_number: "ENR-2026-001", roll_number: "BCA-22-001", department: "BCA", academic_year: "Third Year" },
  { id: "usr_student2", enrollment_number: "ENR-2026-045", roll_number: "BCA-22-045", department: "BCA", academic_year: "Third Year" },
  { id: "usr_student3", enrollment_number: "ENR-2026-012", roll_number: "BCA-22-012", department: "BCA", academic_year: "Third Year" },
  { id: "usr_student4", enrollment_number: "ENR-2026-088", roll_number: "BCA-22-088", department: "BCA", academic_year: "Third Year" }
];

const teachers = [
  { id: "usr_teacher", employee_id: "EMP-2026-101", department: "BCA" }
];

const subjects = [
  { id: "sub_dbms", name: "Database Management Systems", code: "BCA-301", department: "BCA", academic_year: "Third Year", teacher_id: "usr_teacher", credits: 4, is_active: true, created_at: new Date(), updated_at: new Date() },
  { id: "sub_cn", name: "Computer Networks", code: "BCA-302", department: "BCA", academic_year: "Third Year", teacher_id: "usr_teacher", credits: 3, is_active: true, created_at: new Date(), updated_at: new Date() },
  { id: "sub_java", name: "Java Programming", code: "BCA-303", department: "BCA", academic_year: "Third Year", teacher_id: "usr_teacher", credits: 4, is_active: true, created_at: new Date(), updated_at: new Date() },
  { id: "sub_se", name: "Software Engineering", code: "BCA-304", department: "BCA", academic_year: "Third Year", teacher_id: "usr_teacher", credits: 3, is_active: true, created_at: new Date(), updated_at: new Date() }
];

const timetables = [
  { id: "tt_mon_dbms", department: "BCA", academic_year: "Third Year", day: "Monday", start_time: "09:00 AM", end_time: "10:30 AM", subject_id: "sub_dbms", teacher_id: "usr_teacher", room: "Room 102" },
  { id: "tt_mon_cn", department: "BCA", academic_year: "Third Year", day: "Monday", start_time: "11:00 AM", end_time: "12:30 PM", subject_id: "sub_cn", teacher_id: "usr_teacher", room: "Room 104" },
  { id: "tt_mon_java", department: "BCA", academic_year: "Third Year", day: "Monday", start_time: "02:00 PM", end_time: "04:00 PM", subject_id: "sub_java", teacher_id: "usr_teacher", room: "Lab 3" },
  { id: "tt_tue_se", department: "BCA", academic_year: "Third Year", day: "Tuesday", start_time: "09:00 AM", end_time: "10:30 AM", subject_id: "sub_se", teacher_id: "usr_teacher", room: "Room 201" },
  { id: "tt_tue_dbms", department: "BCA", academic_year: "Third Year", day: "Tuesday", start_time: "11:00 AM", end_time: "12:30 PM", subject_id: "sub_dbms", teacher_id: "usr_teacher", room: "Room 102" },
  { id: "tt_wed_cn", department: "BCA", academic_year: "Third Year", day: "Wednesday", start_time: "09:00 AM", end_time: "10:30 AM", subject_id: "sub_cn", teacher_id: "usr_teacher", room: "Room 104" },
  { id: "tt_wed_java", department: "BCA", academic_year: "Third Year", day: "Wednesday", start_time: "02:00 PM", end_time: "04:00 PM", subject_id: "sub_java", teacher_id: "usr_teacher", room: "Lab 3" },
  { id: "tt_thu_se", department: "BCA", academic_year: "Third Year", day: "Thursday", start_time: "09:00 AM", end_time: "10:30 AM", subject_id: "sub_se", teacher_id: "usr_teacher", room: "Room 201" },
  { id: "tt_thu_dbms", department: "BCA", academic_year: "Third Year", day: "Thursday", start_time: "11:00 AM", end_time: "12:30 PM", subject_id: "sub_dbms", teacher_id: "usr_teacher", room: "Room 102" },
  { id: "tt_fri_cn", department: "BCA", academic_year: "Third Year", day: "Friday", start_time: "09:00 AM", end_time: "10:30 AM", subject_id: "sub_cn", teacher_id: "usr_teacher", room: "Room 104" },
  { id: "tt_fri_java", department: "BCA", academic_year: "Third Year", day: "Friday", start_time: "02:00 PM", end_time: "04:00 PM", subject_id: "sub_java", teacher_id: "usr_teacher", room: "Lab 3" },
  { id: "tt_sat_se", department: "BCA", academic_year: "Third Year", day: "Saturday", start_time: "09:00 AM", end_time: "10:30 AM", subject_id: "sub_se", teacher_id: "usr_teacher", room: "Room 201" }
];

const todayStr = new Date().toISOString().split("T")[0];
const yesterdayStr = new Date(Date.now() - 86400000).toISOString().split("T")[0];
const day2agoStr = new Date(Date.now() - 86400000 * 2).toISOString().split("T")[0];
const day3agoStr = new Date(Date.now() - 86400000 * 3).toISOString().split("T")[0];
const day4agoStr = new Date(Date.now() - 86400000 * 4).toISOString().split("T")[0];
const day5agoStr = new Date(Date.now() - 86400000 * 5).toISOString().split("T")[0];

const attendance = [
  // Student 1 (Amit)
  { id: "att_1", student_id: "usr_student", subject_id: "sub_dbms", date: todayStr, status: "present", marked_by: "usr_teacher", marked_at: new Date() },
  { id: "att_2", student_id: "usr_student", subject_id: "sub_cn", date: todayStr, status: "absent", marked_by: "usr_teacher", marked_at: new Date() },
  { id: "att_3", student_id: "usr_student", subject_id: "sub_java", date: yesterdayStr, status: "present", marked_by: "usr_teacher", marked_at: new Date() },
  { id: "att_4", student_id: "usr_student", subject_id: "sub_se", date: yesterdayStr, status: "present", marked_by: "usr_teacher", marked_at: new Date() },
  { id: "att_5", student_id: "usr_student", subject_id: "sub_dbms", date: day2agoStr, status: "present", marked_by: "usr_teacher", marked_at: new Date() },
  { id: "att_6", student_id: "usr_student", subject_id: "sub_cn", date: day2agoStr, status: "absent", marked_by: "usr_teacher", marked_at: new Date() },
  { id: "att_7", student_id: "usr_student", subject_id: "sub_java", date: day3agoStr, status: "present", marked_by: "usr_teacher", marked_at: new Date() },
  { id: "att_8", student_id: "usr_student", subject_id: "sub_se", date: day3agoStr, status: "present", marked_by: "usr_teacher", marked_at: new Date() },
  { id: "att_9", student_id: "usr_student", subject_id: "sub_dbms", date: day4agoStr, status: "present", marked_by: "usr_teacher", marked_at: new Date() },
  { id: "att_10", student_id: "usr_student", subject_id: "sub_cn", date: day4agoStr, status: "present", marked_by: "usr_teacher", marked_at: new Date() },
  { id: "att_11", student_id: "usr_student", subject_id: "sub_java", date: day5agoStr, status: "late", marked_by: "usr_teacher", marked_at: new Date() },
  { id: "att_12", student_id: "usr_student", subject_id: "sub_se", date: day5agoStr, status: "present", marked_by: "usr_teacher", marked_at: new Date() },

  // Student 2 (Rahul)
  { id: "att_13", student_id: "usr_student2", subject_id: "sub_dbms", date: todayStr, status: "absent", marked_by: "usr_teacher", marked_at: new Date() },
  { id: "att_14", student_id: "usr_student2", subject_id: "sub_cn", date: todayStr, status: "absent", marked_by: "usr_teacher", marked_at: new Date() },
  { id: "att_15", student_id: "usr_student2", subject_id: "sub_java", date: yesterdayStr, status: "present", marked_by: "usr_teacher", marked_at: new Date() },
  { id: "att_16", student_id: "usr_student2", subject_id: "sub_se", date: yesterdayStr, status: "absent", marked_by: "usr_teacher", marked_at: new Date() },
  { id: "att_17", student_id: "usr_student2", subject_id: "sub_dbms", date: day2agoStr, status: "present", marked_by: "usr_teacher", marked_at: new Date() },
  { id: "att_18", student_id: "usr_student2", subject_id: "sub_cn", date: day2agoStr, status: "absent", marked_by: "usr_teacher", marked_at: new Date() },
  { id: "att_19", student_id: "usr_student2", subject_id: "sub_java", date: day3agoStr, status: "present", marked_by: "usr_teacher", marked_at: new Date() },
  { id: "att_20", student_id: "usr_student2", subject_id: "sub_se", date: day3agoStr, status: "absent", marked_by: "usr_teacher", marked_at: new Date() },

  // Student 3 (Kriti)
  { id: "att_21", student_id: "usr_student3", subject_id: "sub_dbms", date: todayStr, status: "present", marked_by: "usr_teacher", marked_at: new Date() },
  { id: "att_22", student_id: "usr_student3", subject_id: "sub_cn", date: todayStr, status: "absent", marked_by: "usr_teacher", marked_at: new Date() },
  { id: "att_23", student_id: "usr_student3", subject_id: "sub_java", date: yesterdayStr, status: "present", marked_by: "usr_teacher", marked_at: new Date() },
  { id: "att_24", student_id: "usr_student3", subject_id: "sub_se", date: yesterdayStr, status: "present", marked_by: "usr_teacher", marked_at: new Date() },
  { id: "att_25", student_id: "usr_student3", subject_id: "sub_dbms", date: day2agoStr, status: "present", marked_by: "usr_teacher", marked_at: new Date() },
  { id: "att_26", student_id: "usr_student3", subject_id: "sub_cn", date: day2agoStr, status: "present", marked_by: "usr_teacher", marked_at: new Date() },
  { id: "att_27", student_id: "usr_student3", subject_id: "sub_java", date: day3agoStr, status: "present", marked_by: "usr_teacher", marked_at: new Date() },
  { id: "att_28", student_id: "usr_student3", subject_id: "sub_se", date: day3agoStr, status: "absent", marked_by: "usr_teacher", marked_at: new Date() },

  // Student 4 (Rohan)
  { id: "att_29", student_id: "usr_student4", subject_id: "sub_dbms", date: todayStr, status: "absent", marked_by: "usr_teacher", marked_at: new Date() },
  { id: "att_30", student_id: "usr_student4", subject_id: "sub_cn", date: todayStr, status: "absent", marked_by: "usr_teacher", marked_at: new Date() },
  { id: "att_31", student_id: "usr_student4", subject_id: "sub_java", date: yesterdayStr, status: "absent", marked_by: "usr_teacher", marked_at: new Date() },
  { id: "att_32", student_id: "usr_student4", subject_id: "sub_se", date: yesterdayStr, status: "present", marked_by: "usr_teacher", marked_at: new Date() },
  { id: "att_33", student_id: "usr_student4", subject_id: "sub_dbms", date: day2agoStr, status: "absent", marked_by: "usr_teacher", marked_at: new Date() },
  { id: "att_34", student_id: "usr_student4", subject_id: "sub_cn", date: day2agoStr, status: "absent", marked_by: "usr_teacher", marked_at: new Date() },
  { id: "att_35", student_id: "usr_student4", subject_id: "sub_java", date: day3agoStr, status: "present", marked_by: "usr_teacher", marked_at: new Date() },
  { id: "att_36", student_id: "usr_student4", subject_id: "sub_se", date: day3agoStr, status: "present", marked_by: "usr_teacher", marked_at: new Date() }
];

const leaveRequests = [
  { id: "lev_1", student_id: "usr_student", from_date: todayStr, to_date: todayStr, reason: "Severe fever", type: "medical", status: "approved", approved_by: "usr_teacher", approved_at: new Date(), created_at: new Date(), updated_at: new Date() },
  { id: "lev_2", student_id: "usr_student2", from_date: todayStr, to_date: todayStr, reason: "Family function", type: "personal", status: "pending", created_at: new Date(), updated_at: new Date() }
];

const activityLogs = [
  { id: "act_1", user_id: "usr_admin", user_name: "Vicky Pandey", action: "User Created", details: "Added teacher Prof. Rajesh Sharma", created_at: new Date() },
  { id: "act_2", user_id: "usr_teacher", user_name: "Prof. Rajesh Sharma", action: "Attendance Marked", details: "BCA Third Year - Subject: Database Management Systems", created_at: new Date() },
  { id: "act_3", user_name: "System", action: "Backup Completed", details: "Daily database snapshot successful", created_at: new Date() }
];

const notifications = [
  { id: "ntf_1", user_id: "usr_student", title: "Attendance Marked", message: "Your attendance for Database Management Systems has been marked as Present.", type: "attendance", is_read: false, link: "/student/attendance", created_at: new Date() },
  { id: "ntf_2", user_id: "usr_student", title: "Leave Approved", message: "Your medical leave request has been approved.", type: "leave", is_read: false, link: "/student/leave-requests", created_at: new Date() },
  { id: "ntf_3", user_id: "usr_teacher", title: "Leave Request Pending", message: "Rahul Sen has submitted a personal leave request for review.", type: "leave", is_read: false, link: "/teacher/students", created_at: new Date() }
];

async function seed() {
  const client = new MongoClient(uri);

  try {
    console.log("Connecting to MongoDB...");
    await client.connect();
    const db = client.db();

    console.log("Connected successfully! Seeding collections...");

    // Clean up
    await Promise.all([
      db.collection("profiles").deleteMany({}),
      db.collection("students").deleteMany({}),
      db.collection("teachers").deleteMany({}),
      db.collection("subjects").deleteMany({}),
      db.collection("timetables").deleteMany({}),
      db.collection("attendances").deleteMany({}),
      db.collection("leaverequests").deleteMany({}),
      db.collection("activitylogs").deleteMany({}),
      db.collection("notifications").deleteMany({})
    ]);

    // Insert
    await Promise.all([
      db.collection("profiles").insertMany(profiles),
      db.collection("students").insertMany(students),
      db.collection("teachers").insertMany(teachers),
      db.collection("subjects").insertMany(subjects),
      db.collection("timetables").insertMany(timetables),
      db.collection("attendances").insertMany(attendance),
      db.collection("leaverequests").insertMany(leaveRequests),
      db.collection("activitylogs").insertMany(activityLogs),
      db.collection("notifications").insertMany(notifications)
    ]);

    console.log("Seeding complete! Database is fully set up for testing.");
  } catch (error) {
    console.error("Seeding failed:", error);
  } finally {
    await client.close();
  }
}

seed();

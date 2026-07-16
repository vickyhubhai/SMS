const { MongoClient, ObjectId } = require("mongodb");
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

const defaultPassword = "terrorbhai";
const hashedPassword = bcrypt.hashSync(defaultPassword, 10);

async function seed() {
  const client = new MongoClient(uri);

  try {
    console.log("Connecting to MongoDB...");
    await client.connect();
    const db = client.db();
    console.log("Connected successfully! Wiping old collections...");

    // Collections list
    const collections = [
      "roles",
      "departments",
      "courses",
      "academicyears",
      "semesters",
      "sections",
      "batches",
      "profiles",
      "students",
      "teachers",
      "subjects",
      "timetables",
      "attendances",
      "leaverequests",
      "activitylogs",
      "notifications",
    ];

    for (const coll of collections) {
      await db.collection(coll).deleteMany({});
    }

    console.log("Wipe complete. Seeding configuration values...");

    // 1. Roles
    const roleAdminId = new ObjectId();
    const roleTeacherId = new ObjectId();
    const roleStudentId = new ObjectId();
    
    await db.collection("roles").insertMany([
      { _id: roleAdminId, name: "admin" },
      { _id: roleTeacherId, name: "teacher" },
      { _id: roleStudentId, name: "student" },
    ]);

    // 2. Departments
    const deptBcaId = new ObjectId();
    const deptBscItId = new ObjectId();

    await db.collection("departments").insertMany([
      { _id: deptBcaId, name: "Bachelor of Computer Applications", code: "BCA" },
      { _id: deptBscItId, name: "Bachelor of Science in Information Technology", code: "BSC IT" },
    ]);

    // 3. Courses
    const courseBcaId = new ObjectId();
    const courseBscItId = new ObjectId();

    await db.collection("courses").insertMany([
      { _id: courseBcaId, name: "BCA Honours", code: "BCA", department: deptBcaId },
      { _id: courseBscItId, name: "BSc IT Honours", code: "BSC IT", department: deptBscItId },
    ]);

    // 4. Academic Years
    const year1Id = new ObjectId();
    const year2Id = new ObjectId();
    const year3Id = new ObjectId();

    await db.collection("academicyears").insertMany([
      { _id: year1Id, name: "First Year", order: 1 },
      { _id: year2Id, name: "Second Year", order: 2 },
      { _id: year3Id, name: "Third Year", order: 3 },
    ]);

    // 5. Semesters
    const sem5Id = new ObjectId();
    const sem6Id = new ObjectId();

    await db.collection("semesters").insertMany([
      { _id: sem5Id, name: "Semester 5", course: courseBcaId, academicYear: year3Id },
      { _id: sem6Id, name: "Semester 6", course: courseBcaId, academicYear: year3Id },
    ]);

    // 6. Sections
    const secAId = new ObjectId();
    const secBId = new ObjectId();

    await db.collection("sections").insertMany([
      { _id: secAId, name: "A", semester: sem5Id },
      { _id: secBId, name: "B", semester: sem5Id },
    ]);

    // 7. Batches
    const batch1Id = new ObjectId();
    const batch2Id = new ObjectId();

    await db.collection("batches").insertMany([
      { _id: batch1Id, name: "Batch 1", section: secAId },
      { _id: batch2Id, name: "Batch 2", section: secAId },
    ]);

    console.log("Academic configuration seeded. Creating User Profiles...");

    // 8. Profiles (Admin, Teacher, Students)
    const profAdminId = new ObjectId();
    const profTeacherId = new ObjectId();
    const profStudent1Id = new ObjectId();
    const profStudent2Id = new ObjectId();
    const profStudent3Id = new ObjectId();
    const profStudent4Id = new ObjectId();

    const profiles = [
      {
        _id: profAdminId,
        id: "usr_admin",
        email: "pandeyvicky185@gmail.com",
        password_hash: hashedPassword,
        name: "Vicky Pandey",
        role: roleAdminId,
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        _id: profTeacherId,
        id: "usr_teacher",
        email: "teacher@academy-ledger.edu",
        password_hash: hashedPassword,
        name: "Prof. Rajesh Sharma",
        role: roleTeacherId,
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        _id: profStudent1Id,
        id: "usr_student",
        email: "student@academy-ledger.edu",
        password_hash: hashedPassword,
        name: "Amit Verma",
        role: roleStudentId,
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        _id: profStudent2Id,
        id: "usr_student2",
        email: "rahul@academy-ledger.edu",
        password_hash: hashedPassword,
        name: "Rahul Sen",
        role: roleStudentId,
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        _id: profStudent3Id,
        id: "usr_student3",
        email: "kriti@academy-ledger.edu",
        password_hash: hashedPassword,
        name: "Kriti Sharma",
        role: roleStudentId,
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        _id: profStudent4Id,
        id: "usr_student4",
        email: "rohan@academy-ledger.edu",
        password_hash: hashedPassword,
        name: "Rohan Das",
        role: roleStudentId,
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
      },
    ];

    await db.collection("profiles").insertMany(profiles);

    // 9. Subjects
    const subDbmsId = new ObjectId();
    const subCnId = new ObjectId();
    const subJavaId = new ObjectId();
    const subSeId = new ObjectId();

    const subjects = [
      {
        _id: subDbmsId,
        id: "sub_dbms",
        name: "Database Management Systems",
        code: "BCA-301",
        department: deptBcaId,
        course: courseBcaId,
        academic_year: year3Id,
        semester: sem5Id,
        teacher: profAdminId, // references Profile
        credits: 4,
        lecture_hours: 45,
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        _id: subCnId,
        id: "sub_cn",
        name: "Computer Networks",
        code: "BCA-302",
        department: deptBcaId,
        course: courseBcaId,
        academic_year: year3Id,
        semester: sem5Id,
        teacher: profTeacherId,
        credits: 3,
        lecture_hours: 36,
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        _id: subJavaId,
        id: "sub_java",
        name: "Java Programming",
        code: "BCA-303",
        department: deptBcaId,
        course: courseBcaId,
        academic_year: year3Id,
        semester: sem5Id,
        teacher: profTeacherId,
        credits: 4,
        lecture_hours: 50,
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        _id: subSeId,
        id: "sub_se",
        name: "Software Engineering",
        code: "BCA-304",
        department: deptBcaId,
        course: courseBcaId,
        academic_year: year3Id,
        semester: sem5Id,
        teacher: profTeacherId,
        credits: 3,
        lecture_hours: 36,
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
      },
    ];

    await db.collection("subjects").insertMany(subjects);

    // 10. Teachers
    const teacherId = new ObjectId();
    await db.collection("teachers").insertOne({
      _id: teacherId,
      id: "usr_teacher",
      employee_id: "EMP-2026-101",
      department: deptBcaId,
      courses: [courseBcaId],
      academic_years: [year3Id],
      subjects: [subCnId, subJavaId, subSeId],
      qualification: "PhD Computer Science",
      specialization: "Networks and Databases",
      designation: "Assistant Professor",
      phone: "+91 9876543210",
      joining_date: new Date(),
      status: "ACTIVE",
    });

    // 11. Students
    const stu1Id = new ObjectId();
    const stu2Id = new ObjectId();
    const stu3Id = new ObjectId();
    const stu4Id = new ObjectId();

    const studentsList = [
      {
        _id: stu1Id,
        id: "usr_student",
        enrollment_number: "ENR-2026-001",
        roll_number: "BCA-22-001",
        department: deptBcaId,
        course: courseBcaId,
        academic_year: year3Id,
        semester: sem5Id,
        section: secAId,
        batch: batch1Id,
        email: "student@academy-ledger.edu",
        password: hashedPassword,
        mustChangePassword: true,
        accountStatus: "ACTIVE",
        join_date: new Date(),
      },
      {
        _id: stu2Id,
        id: "usr_student2",
        enrollment_number: "ENR-2026-045",
        roll_number: "BCA-22-045",
        department: deptBcaId,
        course: courseBcaId,
        academic_year: year3Id,
        semester: sem5Id,
        section: secAId,
        batch: batch1Id,
        email: "rahul@academy-ledger.edu",
        password: hashedPassword,
        mustChangePassword: true,
        accountStatus: "ACTIVE",
        join_date: new Date(),
      },
      {
        _id: stu3Id,
        id: "usr_student3",
        enrollment_number: "ENR-2026-012",
        roll_number: "BCA-22-012",
        department: deptBcaId,
        course: courseBcaId,
        academic_year: year3Id,
        semester: sem5Id,
        section: secAId,
        batch: batch1Id,
        email: "kriti@academy-ledger.edu",
        password: hashedPassword,
        mustChangePassword: true,
        accountStatus: "ACTIVE",
        join_date: new Date(),
      },
      {
        _id: stu4Id,
        id: "usr_student4",
        enrollment_number: "ENR-2026-088",
        roll_number: "BCA-22-088",
        department: deptBcaId,
        course: courseBcaId,
        academic_year: year3Id,
        semester: sem5Id,
        section: secAId,
        batch: batch1Id,
        email: "rohan@academy-ledger.edu",
        password: hashedPassword,
        mustChangePassword: true,
        accountStatus: "ACTIVE",
        join_date: new Date(),
      },
    ];

    await db.collection("students").insertMany(studentsList);

    // 12. Timetable
    const timetables = [
      { id: "tt_mon_dbms", department: deptBcaId, academic_year: year3Id, day: "Monday", start_time: "09:00 AM", end_time: "10:30 AM", subject_id: subDbmsId, teacher_id: profAdminId, room: "Room 102" },
      { id: "tt_mon_cn", department: deptBcaId, academic_year: year3Id, day: "Monday", start_time: "11:00 AM", end_time: "12:30 PM", subject_id: subCnId, teacher_id: profTeacherId, room: "Room 104" },
      { id: "tt_mon_java", department: deptBcaId, academic_year: year3Id, day: "Monday", start_time: "02:00 PM", end_time: "04:00 PM", subject_id: subJavaId, teacher_id: profTeacherId, room: "Lab 3" },
      { id: "tt_tue_se", department: deptBcaId, academic_year: year3Id, day: "Tuesday", start_time: "09:00 AM", end_time: "10:30 AM", subject_id: subSeId, teacher_id: profTeacherId, room: "Room 201" },
    ];
    await db.collection("timetables").insertMany(timetables);

    // 13. Attendance
    const todayStr = new Date().toISOString().split("T")[0];
    const yesterdayStr = new Date(Date.now() - 86400000).toISOString().split("T")[0];
    const day2agoStr = new Date(Date.now() - 86400000 * 2).toISOString().split("T")[0];

    const attendanceList = [
      // Amit
      { id: "att_1", student_id: stu1Id, subject_id: subDbmsId, date: todayStr, status: "present", marked_by: profAdminId, marked_at: new Date() },
      { id: "att_2", student_id: stu1Id, subject_id: subCnId, date: todayStr, status: "absent", marked_by: profTeacherId, marked_at: new Date() },
      { id: "att_3", student_id: stu1Id, subject_id: subJavaId, date: yesterdayStr, status: "present", marked_by: profTeacherId, marked_at: new Date() },
      { id: "att_4", student_id: stu1Id, subject_id: subSeId, date: yesterdayStr, status: "present", marked_by: profTeacherId, marked_at: new Date() },
      
      // Rahul
      { id: "att_5", student_id: stu2Id, subject_id: subDbmsId, date: todayStr, status: "absent", marked_by: profAdminId, marked_at: new Date() },
      { id: "att_6", student_id: stu2Id, subject_id: subCnId, date: todayStr, status: "absent", marked_by: profTeacherId, marked_at: new Date() },
      
      // Kriti
      { id: "att_7", student_id: stu3Id, subject_id: subDbmsId, date: todayStr, status: "present", marked_by: profAdminId, marked_at: new Date() },
      { id: "att_8", student_id: stu3Id, subject_id: subCnId, date: todayStr, status: "present", marked_by: profTeacherId, marked_at: new Date() },
    ];
    await db.collection("attendances").insertMany(attendanceList);

    // 14. Leave Requests
    const leaveRequests = [
      { id: "lev_1", student_id: stu1Id, from_date: todayStr, to_date: todayStr, reason: "Severe fever", type: "medical", status: "approved", approved_by: profTeacherId, approved_at: new Date(), created_at: new Date(), updated_at: new Date() },
      { id: "lev_2", student_id: stu2Id, from_date: todayStr, to_date: todayStr, reason: "Family function", type: "personal", status: "pending", created_at: new Date(), updated_at: new Date() },
    ];
    await db.collection("leaverequests").insertMany(leaveRequests);

    // 15. Activity Logs
    const activityLogs = [
      { id: "act_1", user_id: "usr_admin", user_name: "Vicky Pandey", action: "User Created", details: "Added teacher Prof. Rajesh Sharma", created_at: new Date() },
      { id: "act_2", user_id: "usr_teacher", user_name: "Prof. Rajesh Sharma", action: "Attendance Marked", details: "BCA Third Year - Subject: Database Management Systems", created_at: new Date() },
    ];
    await db.collection("activitylogs").insertMany(activityLogs);

    // 16. Notifications
    const notifications = [
      { id: "ntf_1", user_id: "usr_student", title: "Attendance Marked", message: "Your attendance for Database Management Systems has been marked.", type: "attendance", is_read: false, link: "/student/attendance", created_at: new Date() },
    ];
    await db.collection("notifications").insertMany(notifications);

    console.log("Seeding complete! Database is fully set up with dynamic relations.");
  } catch (error) {
    console.error("Seeding failed:", error);
  } finally {
    await client.close();
  }
}

seed();

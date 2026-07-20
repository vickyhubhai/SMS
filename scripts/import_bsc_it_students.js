const { MongoClient, ObjectId } = require("mongodb");
const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");

// Load .env.local
const envPath = path.join(__dirname, "..", ".env.local");
let uri = process.env.MONGODB_URI;

if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, "utf-8");
  envContent.split("\n").forEach((line) => {
    const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
    if (match) {
      const key = match[1];
      let value = match[2] || "";
      if (value.startsWith('"') && value.endsWith('"')) {
        value = value.slice(1, -1);
      }
      if (key === "MONGODB_URI") uri = value.trim();
    }
  });
}

if (!uri) {
  console.error("Missing MONGODB_URI in environment or .env.local");
  process.exit(1);
}

const studentDataset = [
  { sr_no: 1, enrollment_number: "24BSCITG001", name: "MILAP NARESHBHAI CHAVADA" },
  { sr_no: 2, enrollment_number: "24BSCITG002", name: "GAURAVKUMAR RAMESHBHAI CHAUHAN" },
  { sr_no: 3, enrollment_number: "24BSCITG003", name: "BHAVDIP SURESHKUMAR VADHEL" },
  { sr_no: 4, enrollment_number: "24BSCITG004", name: "DEVASU SANJAYBHAI NALIYAPARA" },
  { sr_no: 5, enrollment_number: "24BSCITG005", name: "JENISH PRAVINBHAI PATEL" },
  { sr_no: 6, enrollment_number: "24BSCITG006", name: "VANSH RAKESHKUMAR PATEL" },
  { sr_no: 7, enrollment_number: "24BSCITG007", name: "ADITYA TUSHARBHAI RATHOD" },
  { sr_no: 8, enrollment_number: "24BSCITG008", name: "FAIZAN IQBAL BAPU" },
  { sr_no: 9, enrollment_number: "24BSCITG009", name: "RIDDHIBEN MAHENDRABHAI PRAJAPATI" },
  { sr_no: 10, enrollment_number: "24BSCITG010", name: "HARSHKUMAR PRAGNESHBHAI HINGU" },
  { sr_no: 11, enrollment_number: "24BSCITG011", name: "ANSH HITESHBHAI SOLANKI" },
  { sr_no: 12, enrollment_number: "24BSCITG012", name: "ADITYA HITESHKUMAR PATEL" },
  { sr_no: 13, enrollment_number: "24BSCITG013", name: "DARSHAN HASHMUKHKUMAR PATEL" },
  { sr_no: 14, enrollment_number: "24BSCITG014", name: "DHRUVIL PIYUSHBHAI PADHIYAR" },
  { sr_no: 15, enrollment_number: "24BSCITG015", name: "HARSH JAGDISHCHANDRA PATEL" },
  { sr_no: 16, enrollment_number: "24BSCITG016", name: "SHUBHAM RAGHUVIRSINH MAHIDA" },
  { sr_no: 17, enrollment_number: "24BSCITG017", name: "HIMANSHU KISHORKUMAR INANI" },
  { sr_no: 18, enrollment_number: "24BSCITG018", name: "PRERAKKUMAR DILIP PATEL" },
  { sr_no: 19, enrollment_number: "24BSCITG019", name: "ASHUTOSH KAMLESH PANDEY" },
  { sr_no: 20, enrollment_number: "24BSCITG020", name: "RITULKUMAR SANJAYBHAI THAKKAR" },
  { sr_no: 21, enrollment_number: "24BSCITG021", name: "DISHA CHETANKUMAR PATEL" },
  { sr_no: 22, enrollment_number: "24BSCITG022", name: "RIDDHIBEN PRAVINSINH RAULJI" },
  { sr_no: 23, enrollment_number: "24BSCITG023", name: "JAY KAMLESH PATEL" },
  { sr_no: 24, enrollment_number: "24BSCITG024", name: "JAYDEEP KALPESHBHAI BHARWAD" },
  { sr_no: 25, enrollment_number: "24BSCITG025", name: "KISHAN HASMUKHBHAI BHARWAD" },
  { sr_no: 26, enrollment_number: "24BSCITG026", name: "RAVIRAJSINH VIJAYSINH RAJ" },
  { sr_no: 27, enrollment_number: "24BSCITG027", name: "DHRUVIL KETANBHAI KADAM" },
  { sr_no: 28, enrollment_number: "24BSCITF028", name: "VED NAGINBHAI PARMAR" },
  { sr_no: 29, enrollment_number: "24BSCITG029", name: "MEET PARESHKUMAR MEHTA" },
  { sr_no: 30, enrollment_number: "24BSCITG030", name: "ROSHNI SANJAYKUMAR PATEL" },
  { sr_no: 31, enrollment_number: "24BSCITG031", name: "HET SANDIPKUMAR MISTRY" },
  { sr_no: 32, enrollment_number: "24BSCITG032", name: "DHRUV CHIRAGBHAI TRIVEDI" },
  { sr_no: 33, enrollment_number: "24BSCITG033", name: "KULDEEPSINH JAYESHBHAI RATHOD" },
  { sr_no: 34, enrollment_number: "24BSCITG034", name: "NIRMAL RAKESHBHAI PATEL" },
  { sr_no: 35, enrollment_number: "24BSCITG035", name: "DHRUVKUMAR DHARMENDRAKUMAR PATHAK" },
  { sr_no: 36, enrollment_number: "24BSCITG036", name: "ARYA MUKESHBHAI SANCHALA" },
  { sr_no: 37, enrollment_number: "24BSCITG037", name: "JENSHI YOGESHBHAI PATEL" },
  { sr_no: 38, enrollment_number: "24BSCITG038", name: "VEDKUMAR NILESHKUMAR PATEL" },
  { sr_no: 39, enrollment_number: "24BSCITG039", name: "RUDRAX SADANAND PATIL" },
  { sr_no: 40, enrollment_number: "24BSCITG040", name: "VASUDEV NIKUNJKUMAR BHATT" },
  { sr_no: 41, enrollment_number: "24BSCITG041", name: "DHAIRYA BALKRISHNA GANDHARVA" },
  { sr_no: 42, enrollment_number: "24BSCITG042", name: "RIDDHI BHARATBHAI PANCHAL" },
  { sr_no: 43, enrollment_number: "24BSCITG043", name: "SOHAMKUMAR DINESHBHAI PATEL" },
  { sr_no: 44, enrollment_number: "24BSCITG044", name: "DHWANI PRAGNESH KOTHARI" },
  { sr_no: 45, enrollment_number: "24BSCITG045", name: "SHLOK HETALKUMAR SHAH" },
  { sr_no: 46, enrollment_number: "24BSCITG046", name: "HET MAULESHKUMAR UPADHYAY" },
  { sr_no: 47, enrollment_number: "24BSCITG047", name: "MANAV MANISHBHAI RANA" },
  { sr_no: 48, enrollment_number: "24BSCITG048", name: "KUSH VINAYKUMAR PATEL" },
  { sr_no: 49, enrollment_number: "24BSCITG049", name: "SAPANA ARVINDBHAI BHOI" },
  { sr_no: 50, enrollment_number: "24BSCITG050", name: "VANSHIKA DIPAK CHAUHAN" },
  { sr_no: 51, enrollment_number: "24BSCITG051", name: "MANAV HEMANTBHAI KHAVAS" },
  { sr_no: 52, enrollment_number: "24BSCITG052", name: "DIVYAKUMAR PRAGNESHKUMAR PANDYA" },
  { sr_no: 53, enrollment_number: "24BSCITG053", name: "JYOTIBAI DHARMENDRA PATEL" },
  { sr_no: 54, enrollment_number: "24BSCITG054", name: "DIVYAL RITESHKUMAR PATEL" },
  { sr_no: 55, enrollment_number: "24BSCITG055", name: "KHUSHI NITESHKUMAR PATEL" },
  { sr_no: 56, enrollment_number: "24BSCITF056", name: "BHAGYASHREEBEN HARISHBHAI PARMAR" },
  { sr_no: 57, enrollment_number: "24BSCITG057", name: "VICKY RAJNISH PANDEY" },
  { sr_no: 58, enrollment_number: "24BSCITG058", name: "KENILBHAI KAMALKUMAR SONI" },
  { sr_no: 59, enrollment_number: "24BSCITG059", name: "MUKTI SANTOLKUMAR PATEL" },
  { sr_no: 60, enrollment_number: "24BSCITG060", name: "PUJAN CHANDRAKANT PATEL" },
  { sr_no: 61, enrollment_number: "24BSCITG061", name: "RAKESH KANTILAL PUROHIT" },
  { sr_no: 62, enrollment_number: "24BSCITG062", name: "RAJVI ALPESHBHAI PATEL" },
  { sr_no: 63, enrollment_number: "24BSCITF063", name: "JAYKUMAR LAXMIKANT ROHIT" },
  { sr_no: 64, enrollment_number: "24BSCITG064", name: "DHRUV PRITESHKUMAR PATEL" },
  { sr_no: 65, enrollment_number: "24BSCITG065", name: "SMIT NARENDRAKUMAR PATEL" },
  { sr_no: 66, enrollment_number: "24BSCITG066", name: "MANDIP VAKHATSINH SOLANKI" },
  { sr_no: 67, enrollment_number: "24BSCITG067", name: "DEV DHAVALBHAI CHAUHAN" },
  { sr_no: 68, enrollment_number: "24BSCITG068", name: "SARANBEN RAFIKBHAI RANA" },
  { sr_no: 69, enrollment_number: "24BSCITG069", name: "JIYA PRITESH PATEL" },
  { sr_no: 70, enrollment_number: "24BSCITG070", name: "DHRUVKUMAR KIRITBHAI GANDHI" },
  { sr_no: 71, enrollment_number: "24BSCITG071", name: "NILAYKUMAR VISHVANATHAN TRIVEDI" },
  { sr_no: 72, enrollment_number: "24BSCITG072", name: "MAYANKSINH KISHORSINH CHAUHAN" },
  { sr_no: 73, enrollment_number: "24BSCITG073", name: "HARSH JAYANTIBHAI PATEL" },
  { sr_no: 74, enrollment_number: "24BSCITG074", name: "DEVENDRASINH RAJENDRAKUMAR JADAV" },
  { sr_no: 75, enrollment_number: "24BSCITG075", name: "PRATHAMSINH GAJENDRASINH VAGHELA" },
  { sr_no: 76, enrollment_number: "24BSCITG076", name: "JAYKUMAR BHARATBHAI PANCHAL" },
  { sr_no: 77, enrollment_number: "24BSCITG077", name: "DIYABEN DEEPAKBHAI BAROT" },
  { sr_no: 78, enrollment_number: "24BSCITG078", name: "PARI VIPULKUMAR PATEL" },
  { sr_no: 79, enrollment_number: "24BSCITG079", name: "ADNAN ABBASBHAI RAJA" },
  { sr_no: 80, enrollment_number: "24BSCITG080", name: "KRUPALIBEN DEVENDRA SUTHAR" },
  { sr_no: 81, enrollment_number: "24BSCITG081", name: "SMITABEN DHARMENDRASINH RAJ" },
  { sr_no: 82, enrollment_number: "24BSCITG082", name: "NIKHIL OMKAR UPADHYAY" },
  { sr_no: 83, enrollment_number: "24BSCITG083", name: "MEGH JAYANT PATEL" },
  { sr_no: 84, enrollment_number: "24BSCITG084", name: "PRUTHVISH MAHESHKUMAR JOSHI" },
  { sr_no: 85, enrollment_number: "24BSCITG085", name: "KAUSTUBH KIRIT PANCHAL" },
  { sr_no: 86, enrollment_number: "24BSCITG086", name: "ARYAN RAMESHBHAI CHAUHAN" },
  { sr_no: 87, enrollment_number: "24BSCITG087", name: "RIDHAM RAKESHBHAI PATEL" },
  { sr_no: 88, enrollment_number: "24BSCITG088", name: "ABHISHEK KIRITBHAI GANDHI" },
  { sr_no: 89, enrollment_number: "24BSCITG089", name: "JIYA NIKHILKUMAR PARIKH" },
];

async function run() {
  const client = new MongoClient(uri);

  try {
    console.log("Connecting to MongoDB...");
    await client.connect();
    const db = client.db();

    // 1. Clear all existing student records and student profiles
    console.log("Clearing all existing student records & profiles...");
    await db.collection("students").deleteMany({});

    const studentRole = await db.collection("roles").findOne({ name: "student" });
    let roleId = studentRole ? studentRole._id : new ObjectId();

    if (!studentRole) {
      await db.collection("roles").insertOne({ _id: roleId, name: "student" });
    }

    await db.collection("profiles").deleteMany({ role: roleId });

    // 2. Setup BSc IT Department, Course, Year, Sem, Sec, Batch
    let dept = await db.collection("departments").findOne({ code: "BSC IT" });
    let deptId = dept ? dept._id : new ObjectId();
    if (!dept) {
      await db.collection("departments").insertOne({
        _id: deptId,
        name: "Bachelor of Science in Information Technology",
        code: "BSC IT",
      });
    }

    let course = await db.collection("courses").findOne({ code: "BSC IT" });
    let courseId = course ? course._id : new ObjectId();
    if (!course) {
      await db.collection("courses").insertOne({
        _id: courseId,
        name: "B.Sc. IT",
        code: "BSC IT",
        department: deptId,
      });
    }

    let year = await db.collection("academicyears").findOne({ name: "First Year" });
    let yearId = year ? year._id : new ObjectId();
    if (!year) {
      await db.collection("academicyears").insertOne({
        _id: yearId,
        name: "First Year",
        order: 1,
      });
    }

    let sem = await db.collection("semesters").findOne({ name: "Semester 1", course: courseId });
    let semId = sem ? sem._id : new ObjectId();
    if (!sem) {
      await db.collection("semesters").insertOne({
        _id: semId,
        name: "Semester 1",
        course: courseId,
        academicYear: yearId,
      });
    }

    let sec = await db.collection("sections").findOne({ name: "A", semester: semId });
    let secId = sec ? sec._id : new ObjectId();
    if (!sec) {
      await db.collection("sections").insertOne({
        _id: secId,
        name: "A",
        semester: semId,
      });
    }

    let batch = await db.collection("batches").findOne({ name: "Batch 1", section: secId });
    let batchId = batch ? batch._id : new ObjectId();
    if (!batch) {
      await db.collection("batches").insertOne({
        _id: batchId,
        name: "Batch 1",
        section: secId,
      });
    }

    const hashedPassword = bcrypt.hashSync("student123", 10);

    const studentDocs = [];
    const profileDocs = [];

    for (const item of studentDataset) {
      const publicId = `STU_${item.enrollment_number}`;
      const email = `${item.enrollment_number.toLowerCase()}@academy.edu`;

      profileDocs.push({
        id: publicId,
        email: email,
        password_hash: hashedPassword,
        name: item.name,
        role: roleId,
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
      });

      studentDocs.push({
        id: publicId,
        enrollment_number: item.enrollment_number,
        roll_number: item.enrollment_number,
        department: deptId,
        course: courseId,
        academic_year: yearId,
        semester: semId,
        section: secId,
        batch: batchId,
        email: email,
        password: hashedPassword,
        mustChangePassword: true,
        accountStatus: "ACTIVE",
        join_date: new Date(),
      });
    }

    console.log(`Inserting ${profileDocs.length} profile documents...`);
    await db.collection("profiles").insertMany(profileDocs);

    console.log(`Inserting ${studentDocs.length} student documents...`);
    await db.collection("students").insertMany(studentDocs);

    // Create Indexes
    await db.collection("students").createIndex({ enrollment_number: 1 }, { unique: true });
    await db.collection("profiles").createIndex({ name: 1 });

    console.log("SUCCESS! All 89 BSc IT student records successfully imported into MongoDB.");
  } catch (err) {
    console.error("Error importing student dataset:", err);
  } finally {
    await client.close();
  }
}

run();

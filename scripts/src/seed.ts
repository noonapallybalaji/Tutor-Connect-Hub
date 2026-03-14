import { db, usersTable, tutorProfilesTable, subjectsTable, requestsTable, reviewsTable } from "@workspace/db";
import crypto from "crypto";

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password + "tutorconnect_salt").digest("hex");
}

async function seed() {
  console.log("Seeding database...");

  // Subjects
  const subjectData = [
    { name: "Mathematics", icon: "📐" },
    { name: "Science", icon: "🔬" },
    { name: "English", icon: "📚" },
    { name: "Physics", icon: "⚛️" },
    { name: "Chemistry", icon: "🧪" },
    { name: "Programming", icon: "💻" },
    { name: "History", icon: "🏛️" },
    { name: "Biology", icon: "🧬" },
    { name: "Geography", icon: "🌍" },
    { name: "Music", icon: "🎵" },
  ];

  for (const s of subjectData) {
    try {
      await db.insert(subjectsTable).values(s).onConflictDoNothing();
    } catch {}
  }
  console.log("Subjects seeded.");

  // Admin user
  try {
    await db.insert(usersTable).values({
      name: "Platform Admin",
      email: "admin@tutorconnect.com",
      passwordHash: hashPassword("admin123"),
      role: "admin",
      location: "Mumbai",
    }).onConflictDoNothing();
  } catch {}

  // Parent users
  const parentData = [
    { name: "Priya Sharma", email: "priya@example.com", location: "Mumbai" },
    { name: "Rajan Mehta", email: "rajan@example.com", location: "Delhi" },
    { name: "Anita Singh", email: "anita@example.com", location: "Bangalore" },
    { name: "Vikram Patel", email: "vikram@example.com", location: "Chennai" },
  ];

  const parents: any[] = [];
  for (const p of parentData) {
    try {
      const [user] = await db.insert(usersTable).values({
        ...p,
        passwordHash: hashPassword("parent123"),
        role: "parent",
      }).onConflictDoNothing().returning();
      if (user) parents.push(user);
    } catch {}
  }
  console.log("Parents seeded.");

  // Tutor users and profiles
  const tutorData = [
    {
      user: { name: "Dr. Arjun Verma", email: "arjun@example.com", location: "Mumbai" },
      profile: {
        bio: "Experienced mathematics teacher with 10+ years in IIT coaching. Passionate about making complex concepts simple.",
        qualification: "PhD in Mathematics, IIT Bombay",
        experience: 10,
        location: "Mumbai",
        teachingMode: "both" as const,
        hourlyRate: "800",
        subjects: ["Mathematics", "Physics"],
        classLevels: ["Grade 9", "Grade 10", "Grade 11", "Grade 12"],
        demoVideoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        verificationStatus: "approved" as const,
        isAvailable: true,
        responseRate: "98",
      }
    },
    {
      user: { name: "Sneha Iyer", email: "sneha@example.com", location: "Bangalore" },
      profile: {
        bio: "English language expert specializing in grammar, literature and communication skills. IELTS/TOEFL prep specialist.",
        qualification: "MA English Literature, Bangalore University",
        experience: 7,
        location: "Bangalore",
        teachingMode: "online" as const,
        hourlyRate: "600",
        subjects: ["English"],
        classLevels: ["Grade 8", "Grade 9", "Grade 10", "Grade 11", "Grade 12"],
        demoVideoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        verificationStatus: "approved" as const,
        isAvailable: true,
        responseRate: "95",
      }
    },
    {
      user: { name: "Rahul Gupta", email: "rahul@example.com", location: "Delhi" },
      profile: {
        bio: "Chemistry and Biology tutor with a focus on JEE and NEET preparation. Clear explanations with practical examples.",
        qualification: "MSc Chemistry, Delhi University",
        experience: 5,
        location: "Delhi",
        teachingMode: "home" as const,
        hourlyRate: "700",
        subjects: ["Chemistry", "Biology"],
        classLevels: ["Grade 11", "Grade 12"],
        demoVideoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        verificationStatus: "approved" as const,
        isAvailable: true,
        responseRate: "92",
      }
    },
    {
      user: { name: "Meera Krishnan", email: "meera@example.com", location: "Chennai" },
      profile: {
        bio: "Full-stack programming tutor teaching Python, JavaScript, and data structures. Make coding fun and practical.",
        qualification: "BTech Computer Science, Anna University",
        experience: 4,
        location: "Chennai",
        teachingMode: "online" as const,
        hourlyRate: "900",
        subjects: ["Programming"],
        classLevels: ["Grade 10", "Grade 11", "Grade 12", "College"],
        demoVideoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        verificationStatus: "approved" as const,
        isAvailable: true,
        responseRate: "97",
      }
    },
    {
      user: { name: "Suresh Nair", email: "suresh@example.com", location: "Pune" },
      profile: {
        bio: "Physics specialist with deep knowledge of mechanics, thermodynamics, and electromagnetism.",
        qualification: "MSc Physics, Pune University",
        experience: 8,
        location: "Pune",
        teachingMode: "both" as const,
        hourlyRate: "750",
        subjects: ["Physics", "Mathematics"],
        classLevels: ["Grade 11", "Grade 12"],
        demoVideoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        verificationStatus: "approved" as const,
        isAvailable: true,
        responseRate: "90",
      }
    },
    {
      user: { name: "Kavita Bose", email: "kavita@example.com", location: "Kolkata" },
      profile: {
        bio: "Science teacher specializing in making complex scientific concepts easy and engaging for students.",
        qualification: "MSc Biology, Calcutta University",
        experience: 6,
        location: "Kolkata",
        teachingMode: "home" as const,
        hourlyRate: "550",
        subjects: ["Science", "Biology", "Chemistry"],
        classLevels: ["Grade 6", "Grade 7", "Grade 8", "Grade 9", "Grade 10"],
        demoVideoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        verificationStatus: "approved" as const,
        isAvailable: false,
        responseRate: "88",
      }
    },
    {
      user: { name: "Amit Joshi", email: "amit@example.com", location: "Ahmedabad" },
      profile: {
        bio: "Mathematics and programming enthusiast. Helping students crack competitive exams with logical reasoning.",
        qualification: "BTech, DAIICT Gandhinagar",
        experience: 3,
        location: "Ahmedabad",
        teachingMode: "online" as const,
        hourlyRate: "500",
        subjects: ["Mathematics", "Programming"],
        classLevels: ["Grade 9", "Grade 10", "Grade 11", "Grade 12"],
        demoVideoUrl: null,
        verificationStatus: "pending" as const,
        isAvailable: true,
        responseRate: "100",
      }
    },
  ];

  const tutorProfiles: any[] = [];
  const tutorUsers: any[] = [];

  for (const t of tutorData) {
    try {
      const [user] = await db.insert(usersTable).values({
        ...t.user,
        passwordHash: hashPassword("tutor123"),
        role: "tutor",
      }).onConflictDoNothing().returning();

      if (user) {
        tutorUsers.push(user);
        const [profile] = await db.insert(tutorProfilesTable).values({
          userId: user.id,
          ...t.profile,
        }).onConflictDoNothing().returning();
        if (profile) tutorProfiles.push(profile);
      }
    } catch (err) {
      console.error("Error inserting tutor:", err);
    }
  }
  console.log(`Tutors seeded: ${tutorProfiles.length}`);

  // Reviews
  const reviewData = [
    { rating: 5, comment: "Dr. Arjun is exceptional! My son's math scores improved dramatically." },
    { rating: 5, comment: "Best math tutor I have ever hired. Very patient and knowledgeable." },
    { rating: 4, comment: "Great teaching style. Highly recommend for JEE preparation." },
  ];

  if (parents.length > 0 && tutorProfiles.length > 0) {
    for (let i = 0; i < Math.min(reviewData.length, parents.length); i++) {
      try {
        await db.insert(reviewsTable).values({
          tutorId: tutorProfiles[0].id,
          parentId: parents[i % parents.length].id,
          rating: reviewData[i].rating,
          comment: reviewData[i].comment,
        });
      } catch {}
    }

    // More reviews for other tutors
    if (tutorProfiles.length > 1) {
      try {
        await db.insert(reviewsTable).values({
          tutorId: tutorProfiles[1].id,
          parentId: parents[0].id,
          rating: 5,
          comment: "Sneha's English classes transformed my daughter's communication skills!",
        });
        await db.insert(reviewsTable).values({
          tutorId: tutorProfiles[2].id,
          parentId: parents[1].id,
          rating: 4,
          comment: "Rahul explains chemistry concepts very clearly. My son is doing much better now.",
        });
        await db.insert(reviewsTable).values({
          tutorId: tutorProfiles[3].id,
          parentId: parents[2].id,
          rating: 5,
          comment: "Meera is an amazing programming teacher. My daughter went from zero to building websites!",
        });
        await db.insert(reviewsTable).values({
          tutorId: tutorProfiles[4].id,
          parentId: parents[0].id,
          rating: 5,
          comment: "Suresh's physics classes are outstanding. Very systematic approach.",
        });
      } catch {}
    }
  }
  console.log("Reviews seeded.");

  // Tutor requests
  if (parents.length > 0 && tutorProfiles.length > 0) {
    const requestData = [
      {
        parentId: parents[0]?.id,
        tutorId: tutorProfiles[0]?.id,
        subject: "Mathematics",
        classLevel: "Grade 11",
        message: "Looking for help with calculus and trigonometry for JEE preparation.",
        status: "accepted" as const,
        budget: "800",
        teachingMode: "home" as const,
      },
      {
        parentId: parents[1]?.id,
        tutorId: tutorProfiles[1]?.id,
        subject: "English",
        classLevel: "Grade 10",
        message: "Need help with English essay writing and grammar.",
        status: "pending" as const,
        budget: "600",
        teachingMode: "online" as const,
      },
      {
        parentId: parents[2]?.id,
        tutorId: tutorProfiles[2]?.id,
        subject: "Chemistry",
        classLevel: "Grade 12",
        message: "NEET preparation needed for organic chemistry.",
        status: "completed" as const,
        budget: "700",
        teachingMode: "online" as const,
      },
    ];

    for (const r of requestData) {
      if (r.parentId && r.tutorId) {
        try {
          await db.insert(requestsTable).values(r);
        } catch {}
      }
    }
  }
  console.log("Requests seeded.");

  console.log("✅ Database seeded successfully!");
  console.log("\nTest accounts:");
  console.log("Admin: admin@tutorconnect.com / admin123");
  console.log("Parent: priya@example.com / parent123");
  console.log("Tutor: arjun@example.com / tutor123");
}

seed().then(() => process.exit(0)).catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});

import { NextResponse } from "next/server";
import { db } from "@/db";
import { users, members } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST(req: Request) {
  try {
    const { mobileNumber, name } = await req.json();

    if (!mobileNumber || mobileNumber.length < 10) {
      return NextResponse.json({ error: "Kripya valid 10-digit mobile number enter karein." }, { status: 400 });
    }

    // Check if user exists
    let existingUser = await db.select().from(users).where(eq(users.mobileNumber, mobileNumber)).then(res => res[0]);

    if (!existingUser) {
      // Create new user
      const [newUser] = await db.insert(users).values({
        mobileNumber,
        name: name || "Mukhya Sathi",
      }).returning();

      existingUser = newUser;

      // Seed default primary family member ("Self")
      await db.insert(members).values({
        userId: existingUser.id,
        name: name || "Mukhya Sathi (Aap)",
        relation: "Self",
        age: 30,
        gender: "Male",
        bloodGroup: "O+",
        chronicConditions: "Koi nahi",
        emergencyPhone: mobileNumber,
        languagePref: "Hinglish",
        avatarUrl: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80",
      });
    }

    // Get all family members for this user
    const familyMembers = await db.select().from(members).where(eq(members.userId, existingUser.id));

    return NextResponse.json({
      success: true,
      user: existingUser,
      members: familyMembers,
      message: "SEHAT SATHI me aapka swagat hai!"
    });
  } catch (error: any) {
    console.error("Auth API Error:", error);
    return NextResponse.json({ error: error?.message || "Login me samasya aayi." }, { status: 500 });
  }
}

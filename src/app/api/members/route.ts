import { NextResponse } from "next/server";
import { db } from "@/db";
import { members } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json({ error: "userId required" }, { status: 400 });
    }

    const memberList = await db.select().from(members).where(eq(members.userId, parseInt(userId)));
    return NextResponse.json({ members: memberList });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { userId, name, relation, age, gender, bloodGroup, chronicConditions, allergies, emergencyPhone, avatarUrl } = body;

    if (!userId || !name || !relation) {
      return NextResponse.json({ error: "Naam aur rishta zaroori hai." }, { status: 400 });
    }

    const defaultAvatar = avatarUrl || (gender === "Female" 
      ? "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80"
      : "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80");

    const [newMember] = await db.insert(members).values({
      userId: parseInt(userId),
      name,
      relation,
      age: parseInt(age) || 25,
      gender: gender || "Other",
      bloodGroup: bloodGroup || "Unknown",
      chronicConditions: chronicConditions || "N/A",
      allergies: allergies || "None",
      emergencyPhone: emergencyPhone || "",
      avatarUrl: defaultAvatar,
      languagePref: "Hinglish"
    }).returning();

    return NextResponse.json({ success: true, member: newMember });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Member ID required" }, { status: 400 });
    }

    await db.delete(members).where(eq(members.id, parseInt(id)));
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { db } from "@/db";
import { healthRecords, prescriptions } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const memberId = searchParams.get("memberId");

    if (!memberId) {
      return NextResponse.json({ error: "memberId required" }, { status: 400 });
    }

    const records = await db.select()
      .from(healthRecords)
      .where(eq(healthRecords.memberId, parseInt(memberId)))
      .orderBy(desc(healthRecords.recordedAt));

    const rxList = await db.select()
      .from(prescriptions)
      .where(eq(prescriptions.memberId, parseInt(memberId)))
      .orderBy(desc(prescriptions.createdAt));

    return NextResponse.json({ records, prescriptions: rxList });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { memberId, recordType, title, value, notes } = body;

    if (!memberId || !recordType || !title) {
      return NextResponse.json({ error: "memberId, recordType, and title are required" }, { status: 400 });
    }

    const [newRecord] = await db.insert(healthRecords).values({
      memberId: parseInt(memberId),
      recordType,
      title,
      value: value || "",
      notes: notes || "",
    }).returning();

    return NextResponse.json({ success: true, record: newRecord });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

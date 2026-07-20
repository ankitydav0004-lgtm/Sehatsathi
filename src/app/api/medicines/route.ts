import { NextResponse } from "next/server";
import { db } from "@/db";
import { medicines, doseLogs } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const memberId = searchParams.get("memberId");

    if (!memberId) {
      return NextResponse.json({ error: "memberId required" }, { status: 400 });
    }

    const memberMeds = await db.select().from(medicines).where(eq(medicines.memberId, parseInt(memberId)));
    
    // Also get today's dose logs
    const todayStr = new Date().toISOString().split("T")[0];
    const logs = await db.select().from(doseLogs).where(
      and(
        eq(doseLogs.memberId, parseInt(memberId)),
        eq(doseLogs.scheduledDate, todayStr)
      )
    );

    return NextResponse.json({ medicines: memberMeds, logs, date: todayStr });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { memberId, medicineName, purpose, morning, afternoon, evening, night, foodRelation, durationDays, instructionsHindi } = body;

    if (!memberId || !medicineName) {
      return NextResponse.json({ error: "Dawai ka naam zaroori hai." }, { status: 400 });
    }

    const [newMed] = await db.insert(medicines).values({
      memberId: parseInt(memberId),
      medicineName,
      purpose: purpose || "General Care",
      morning: !!morning,
      afternoon: !!afternoon,
      evening: !!evening,
      night: !!night,
      foodRelation: foodRelation || "Khane ke Baad",
      durationDays: parseInt(durationDays) || 7,
      instructionsHindi: instructionsHindi || "Kripya doctor ki salah anusar lein.",
      stockRemaining: (parseInt(durationDays) || 7) * 2,
    }).returning();

    return NextResponse.json({ success: true, medicine: newMed });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { action, medicineId, memberId, timeSlot, scheduledDate, status } = body;

    if (action === "log_dose") {
      const todayStr = scheduledDate || new Date().toISOString().split("T")[0];

      // Check if log exists
      const existingLog = await db.select().from(doseLogs).where(
        and(
          eq(doseLogs.medicineId, parseInt(medicineId)),
          eq(doseLogs.memberId, parseInt(memberId)),
          eq(doseLogs.timeSlot, timeSlot),
          eq(doseLogs.scheduledDate, todayStr)
        )
      ).then(r => r[0]);

      if (existingLog) {
        const [updated] = await db.update(doseLogs)
          .set({ status, takenAt: status === "taken" ? new Date() : null })
          .where(eq(doseLogs.id, existingLog.id))
          .returning();
        
        return NextResponse.json({ success: true, log: updated });
      } else {
        const [inserted] = await db.insert(doseLogs).values({
          medicineId: parseInt(medicineId),
          memberId: parseInt(memberId),
          timeSlot,
          scheduledDate: todayStr,
          status,
          takenAt: status === "taken" ? new Date() : null,
        }).returning();

        return NextResponse.json({ success: true, log: inserted });
      }
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

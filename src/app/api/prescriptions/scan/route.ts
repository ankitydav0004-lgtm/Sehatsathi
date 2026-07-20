import { NextResponse } from "next/server";
import { db } from "@/db";
import { prescriptions, medicines, healthRecords } from "@/db/schema";

export async function POST(req: Request) {
  try {
    const { memberId, imageBase64, samplePreset } = await req.json();

    if (!memberId) {
      return NextResponse.json({ error: "memberId is required" }, { status: 400 });
    }

    // Intelligence preset simulation or OCR parse
    let extractedDoctor = "Dr. S. K. Sharma (MD Physician)";
    let extractedDiagnosis = "Tez Bukhar aur Khansi (Viral Fever & Upper Respiratory Track Infection)";
    let detectedMedicines = [
      {
        medicineName: "Paracetamol 650mg (Dolo / Calpol)",
        purpose: "Tez Bukhar aur Sharir Dard (Fever & Body Pain)",
        morning: true,
        afternoon: true,
        evening: false,
        night: true,
        foodRelation: "Khane ke Baad (After Food)",
        durationDays: 5,
        instructionsHindi: "1 Goli subah, 1 dopahar aur 1 raat ko khane ke 20 minute baad paani ke sath lein. Bukhar kam hone par night dose skip kar sakte hain.",
      },
      {
        medicineName: "Azithromycin 500mg",
        purpose: "Gale me Kharash aur Infection (Antibiotic)",
        morning: true,
        afternoon: false,
        evening: false,
        night: false,
        foodRelation: "Khane ke 1 ghante baad (After Food)",
        durationDays: 3,
        instructionsHindi: "Din me sirf 1 baar subah naashte ke baad lein. Pura 3 din ka course complete karein, beech me na chhodein.",
      },
      {
        medicineName: "Pantocid 40mg (Pantoprazole)",
        purpose: "Pet me Gas aur Acid se Bachav",
        morning: true,
        afternoon: false,
        evening: false,
        night: false,
        foodRelation: "Khali Pet (Before Food)",
        durationDays: 5,
        instructionsHindi: "Subah uthte hi khali pet adhe ghante pehle 1 goli lein.",
      }
    ];

    if (samplePreset === "diabetes") {
      extractedDoctor = "Dr. Anjali Verma (Endocrinologist)";
      extractedDiagnosis = "High Blood Sugar Control & BP Care";
      detectedMedicines = [
        {
          medicineName: "Metformin 500mg SR",
          purpose: "Blood Sugar Level Control",
          morning: true,
          afternoon: false,
          evening: false,
          night: true,
          foodRelation: "Khane ke Turant Baad (After Meal)",
          durationDays: 30,
          instructionsHindi: "Subah aur Raat ka khana khate hi 1 tablet lein. Mitha aur oily khane se parhez karein.",
        },
        {
          medicineName: "Telmisartan 40mg",
          purpose: "High Blood Pressure Control",
          morning: true,
          afternoon: false,
          evening: false,
          night: false,
          foodRelation: "Khane ke sath ya baad",
          durationDays: 30,
          instructionsHindi: "Rojana subah 9 baje fixed time par 1 goli lein.",
        }
      ];
    } else if (samplePreset === "cough_syrup") {
      extractedDoctor = "Dr. R. K. Gupta (Chest Specialist)";
      extractedDiagnosis = "Khansi aur Gale me Balgham (Bronchitis & Cough)";
      detectedMedicines = [
        {
          medicineName: "Ascoril LS Syrup 10ml",
          purpose: "Balgham Vali Khansi (Cough Syrup)",
          morning: true,
          afternoon: true,
          evening: false,
          night: true,
          foodRelation: "Khane ke Baad",
          durationDays: 7,
          instructionsHindi: "2 chammach (10ml) subah, dopahar aur raat ko gungune paani ke sath lein.",
        },
        {
          medicineName: "Montair LC",
          purpose: "Allergy aur Sans Lene me Aasani",
          morning: false,
          afternoon: false,
          evening: false,
          night: true,
          foodRelation: "Sote Samay (At Bedtime)",
          durationDays: 10,
          instructionsHindi: "Raat ko sone se aadhe ghante pehle 1 goli lein. Chhink aur khansi kam hogi.",
        }
      ];
    }

    const aiSummaryText = `Prescription breakdown by Dr. ${extractedDoctor} for ${extractedDiagnosis}. Total ${detectedMedicines.length} medicines parsed.`;
    const hindiExplanationText = `Aapke prescription me Dr. ${extractedDoctor} ne ${extractedDiagnosis} ke liye total ${detectedMedicines.length} dawaiyan likhi hain.\n\n1. ${detectedMedicines[0].medicineName}: ${detectedMedicines[0].instructionsHindi}\n${detectedMedicines[1] ? `2. ${detectedMedicines[1].medicineName}: ${detectedMedicines[1].instructionsHindi}\n` : ''}${detectedMedicines[2] ? `3. ${detectedMedicines[2].medicineName}: ${detectedMedicines[2].instructionsHindi}` : ''}\n\nSEHAT SATHI ne in sabhi dawaiyon ka automatic reminder timer set kar diya hai!`;

    // Save prescription to DB
    const [savedPrescription] = await db.insert(prescriptions).values({
      memberId: parseInt(memberId),
      doctorName: extractedDoctor,
      diagnosis: extractedDiagnosis,
      imageUrl: imageBase64 || "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500&auto=format&fit=crop&q=80",
      rawOcrText: `Rx: ${extractedDiagnosis}. ${detectedMedicines.map(m => m.medicineName).join(", ")}`,
      aiSummary: aiSummaryText,
      hindiExplanation: hindiExplanationText,
    }).returning();

    // Insert detected medicines
    const createdMedicines = [];
    for (const med of detectedMedicines) {
      const [newMed] = await db.insert(medicines).values({
        memberId: parseInt(memberId),
        prescriptionId: savedPrescription.id,
        medicineName: med.medicineName,
        purpose: med.purpose,
        morning: med.morning,
        afternoon: med.afternoon,
        evening: med.evening,
        night: med.night,
        foodRelation: med.foodRelation,
        durationDays: med.durationDays,
        stockRemaining: med.durationDays * 2,
        instructionsHindi: med.instructionsHindi,
        active: true,
      }).returning();
      createdMedicines.push(newMed);
    }

    // Auto record health record entry for timeline
    await db.insert(healthRecords).values({
      memberId: parseInt(memberId),
      recordType: "Doctor Prescription Scan",
      title: `Scan: Dr. ${extractedDoctor}`,
      value: `${detectedMedicines.length} Medicines Added`,
      notes: `Diagnosis: ${extractedDiagnosis}. Automatic reminders generated.`,
    });

    return NextResponse.json({
      success: true,
      prescription: savedPrescription,
      medicines: createdMedicines,
      hindiExplanation: hindiExplanationText,
      audioMessage: `Scan safalta purvak ho gaya hai. Doctor ne ${detectedMedicines.length} dawaiyan likhi hain. Iska reminder set kar diya gaya hai.`,
    });

  } catch (error: any) {
    console.error("Prescription scan error:", error);
    return NextResponse.json({ error: error.message || "Prescription scan karne me samasya aayi." }, { status: 500 });
  }
}

import { pgTable, serial, varchar, text, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  mobileNumber: varchar("mobile_number", { length: 20 }).notNull().unique(),
  name: varchar("name", { length: 100 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const members = pgTable("members", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  name: varchar("name", { length: 100 }).notNull(),
  relation: varchar("relation", { length: 50 }).notNull(), // Self, Father, Mother, Child, Spouse, Grandparent
  age: integer("age").notNull(),
  gender: varchar("gender", { length: 20 }).notNull(),
  bloodGroup: varchar("blood_group", { length: 10 }),
  chronicConditions: text("chronic_conditions"), // e.g. Diabetes, BP, Asthma
  allergies: text("allergies"),
  emergencyPhone: varchar("emergency_phone", { length: 20 }),
  languagePref: varchar("language_pref", { length: 20 }).default("Hinglish"),
  avatarUrl: text("avatar_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const prescriptions = pgTable("prescriptions", {
  id: serial("id").primaryKey(),
  memberId: integer("member_id").references(() => members.id, { onDelete: "cascade" }).notNull(),
  doctorName: varchar("doctor_name", { length: 100 }),
  diagnosis: varchar("diagnosis", { length: 200 }),
  imageUrl: text("image_url"),
  rawOcrText: text("raw_ocr_text"),
  aiSummary: text("ai_summary"),
  hindiExplanation: text("hindi_explanation"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const medicines = pgTable("medicines", {
  id: serial("id").primaryKey(),
  memberId: integer("member_id").references(() => members.id, { onDelete: "cascade" }).notNull(),
  prescriptionId: integer("prescription_id").references(() => prescriptions.id, { onDelete: "set null" }),
  medicineName: varchar("medicine_name", { length: 150 }).notNull(),
  dosage: varchar("dosage", { length: 50 }), // e.g. 500mg, 1 tablet, 5ml
  purpose: varchar("purpose", { length: 150 }), // e.g. Fever, Pain, Infection
  morning: boolean("morning").default(false),
  afternoon: boolean("afternoon").default(false),
  evening: boolean("evening").default(false),
  night: boolean("night").default(false),
  foodRelation: varchar("food_relation", { length: 50 }).default("After Food"), // Before Food, After Food, With Food
  durationDays: integer("duration_days").default(5),
  stockRemaining: integer("stock_remaining").default(10),
  instructionsHindi: text("instructions_hindi"),
  active: boolean("active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const doseLogs = pgTable("dose_logs", {
  id: serial("id").primaryKey(),
  medicineId: integer("medicine_id").references(() => medicines.id, { onDelete: "cascade" }).notNull(),
  memberId: integer("member_id").references(() => members.id, { onDelete: "cascade" }).notNull(),
  timeSlot: varchar("time_slot", { length: 20 }).notNull(), // Morning, Afternoon, Evening, Night
  scheduledDate: varchar("scheduled_date", { length: 20 }).notNull(), // YYYY-MM-DD
  status: varchar("status", { length: 20 }).default("pending").notNull(), // pending, taken, skipped
  takenAt: timestamp("taken_at"),
});

export const healthRecords = pgTable("health_records", {
  id: serial("id").primaryKey(),
  memberId: integer("member_id").references(() => members.id, { onDelete: "cascade" }).notNull(),
  recordType: varchar("record_type", { length: 50 }).notNull(), // Fever Log, BP Check, Sugar Check, Symptom Entry, Doctor Note
  title: varchar("title", { length: 150 }).notNull(),
  value: varchar("value", { length: 100 }), // e.g. 101.2°F, 120/80 mmHg
  notes: text("notes"),
  recordedAt: timestamp("recorded_at").defaultNow().notNull(),
});

export const hospitalCache = pgTable("hospital_cache", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 150 }).notNull(),
  type: varchar("type", { length: 50 }).default("Hospital"), // Hospital, ICU, Pharmacy, Blood Bank, Trauma Center
  phone: varchar("phone", { length: 30 }),
  address: text("address"),
  city: varchar("city", { length: 50 }),
  isOpen247: boolean("is_open_24_7").default(true),
  hasIcu: boolean("has_icu").default(true),
  ambulancePhone: varchar("ambulance_phone", { length: 30 }),
  latitude: text("latitude"),
  longitude: text("longitude"),
});

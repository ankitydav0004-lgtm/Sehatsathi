import { pgTable, serial, varchar, text, boolean, foreignKey, integer, timestamp, unique } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"



export const hospitalCache = pgTable("hospital_cache", {
	id: serial().primaryKey().notNull(),
	name: varchar({ length: 150 }).notNull(),
	type: varchar({ length: 50 }).default('Hospital'),
	phone: varchar({ length: 30 }),
	address: text(),
	city: varchar({ length: 50 }),
	isOpen247: boolean("is_open_24_7").default(true),
	hasIcu: boolean("has_icu").default(true),
	ambulancePhone: varchar("ambulance_phone", { length: 30 }),
	latitude: text(),
	longitude: text(),
});

export const medicines = pgTable("medicines", {
	id: serial().primaryKey().notNull(),
	memberId: integer("member_id").notNull(),
	prescriptionId: integer("prescription_id"),
	medicineName: varchar("medicine_name", { length: 150 }).notNull(),
	dosage: varchar({ length: 50 }),
	purpose: varchar({ length: 150 }),
	morning: boolean().default(false),
	afternoon: boolean().default(false),
	evening: boolean().default(false),
	night: boolean().default(false),
	foodRelation: varchar("food_relation", { length: 50 }).default('After Food'),
	durationDays: integer("duration_days").default(5),
	stockRemaining: integer("stock_remaining").default(10),
	instructionsHindi: text("instructions_hindi"),
	active: boolean().default(true),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.memberId],
			foreignColumns: [members.id],
			name: "medicines_member_id_members_id_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.prescriptionId],
			foreignColumns: [prescriptions.id],
			name: "medicines_prescription_id_prescriptions_id_fk"
		}).onDelete("set null"),
]);

export const doseLogs = pgTable("dose_logs", {
	id: serial().primaryKey().notNull(),
	medicineId: integer("medicine_id").notNull(),
	memberId: integer("member_id").notNull(),
	timeSlot: varchar("time_slot", { length: 20 }).notNull(),
	scheduledDate: varchar("scheduled_date", { length: 20 }).notNull(),
	status: varchar({ length: 20 }).default('pending').notNull(),
	takenAt: timestamp("taken_at", { mode: 'string' }),
}, (table) => [
	foreignKey({
			columns: [table.medicineId],
			foreignColumns: [medicines.id],
			name: "dose_logs_medicine_id_medicines_id_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.memberId],
			foreignColumns: [members.id],
			name: "dose_logs_member_id_members_id_fk"
		}).onDelete("cascade"),
]);

export const members = pgTable("members", {
	id: serial().primaryKey().notNull(),
	userId: integer("user_id").notNull(),
	name: varchar({ length: 100 }).notNull(),
	relation: varchar({ length: 50 }).notNull(),
	age: integer().notNull(),
	gender: varchar({ length: 20 }).notNull(),
	bloodGroup: varchar("blood_group", { length: 10 }),
	chronicConditions: text("chronic_conditions"),
	allergies: text(),
	emergencyPhone: varchar("emergency_phone", { length: 20 }),
	languagePref: varchar("language_pref", { length: 20 }).default('Hinglish'),
	avatarUrl: text("avatar_url"),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "members_user_id_users_id_fk"
		}).onDelete("cascade"),
]);

export const healthRecords = pgTable("health_records", {
	id: serial().primaryKey().notNull(),
	memberId: integer("member_id").notNull(),
	recordType: varchar("record_type", { length: 50 }).notNull(),
	title: varchar({ length: 150 }).notNull(),
	value: varchar({ length: 100 }),
	notes: text(),
	recordedAt: timestamp("recorded_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.memberId],
			foreignColumns: [members.id],
			name: "health_records_member_id_members_id_fk"
		}).onDelete("cascade"),
]);

export const prescriptions = pgTable("prescriptions", {
	id: serial().primaryKey().notNull(),
	memberId: integer("member_id").notNull(),
	doctorName: varchar("doctor_name", { length: 100 }),
	diagnosis: varchar({ length: 200 }),
	imageUrl: text("image_url"),
	rawOcrText: text("raw_ocr_text"),
	aiSummary: text("ai_summary"),
	hindiExplanation: text("hindi_explanation"),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.memberId],
			foreignColumns: [members.id],
			name: "prescriptions_member_id_members_id_fk"
		}).onDelete("cascade"),
]);

export const users = pgTable("users", {
	id: serial().primaryKey().notNull(),
	mobileNumber: varchar("mobile_number", { length: 20 }).notNull(),
	name: varchar({ length: 100 }),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	unique("users_mobile_number_unique").on(table.mobileNumber),
]);

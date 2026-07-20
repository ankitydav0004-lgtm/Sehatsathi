import { relations } from "drizzle-orm/relations";
import { members, medicines, prescriptions, doseLogs, users, healthRecords } from "./schema";

export const medicinesRelations = relations(medicines, ({one, many}) => ({
	member: one(members, {
		fields: [medicines.memberId],
		references: [members.id]
	}),
	prescription: one(prescriptions, {
		fields: [medicines.prescriptionId],
		references: [prescriptions.id]
	}),
	doseLogs: many(doseLogs),
}));

export const membersRelations = relations(members, ({one, many}) => ({
	medicines: many(medicines),
	doseLogs: many(doseLogs),
	user: one(users, {
		fields: [members.userId],
		references: [users.id]
	}),
	healthRecords: many(healthRecords),
	prescriptions: many(prescriptions),
}));

export const prescriptionsRelations = relations(prescriptions, ({one, many}) => ({
	medicines: many(medicines),
	member: one(members, {
		fields: [prescriptions.memberId],
		references: [members.id]
	}),
}));

export const doseLogsRelations = relations(doseLogs, ({one}) => ({
	medicine: one(medicines, {
		fields: [doseLogs.medicineId],
		references: [medicines.id]
	}),
	member: one(members, {
		fields: [doseLogs.memberId],
		references: [members.id]
	}),
}));

export const usersRelations = relations(users, ({many}) => ({
	members: many(members),
}));

export const healthRecordsRelations = relations(healthRecords, ({one}) => ({
	member: one(members, {
		fields: [healthRecords.memberId],
		references: [members.id]
	}),
}));
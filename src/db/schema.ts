import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

// Each pledge's id doubles as the supporter's "Quiet Driver #".
export const pledges = pgTable("pledges", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  driveFor: text("drive_for").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Pledge = typeof pledges.$inferSelect;

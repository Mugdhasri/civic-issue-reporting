import { pgTable, text, doublePrecision, timestamp } from 'drizzle-orm/pg-core'
export const reports = pgTable('reports', {
  id: text().primaryKey(),
  ownerId: text('owner_id').notNull(),
  category: text().notNull(),
  description: text().notNull(),
  location: text().notNull(),
  latitude: doublePrecision().notNull(),
  longitude: doublePrecision().notNull(),
  photoUrl: text('photo_url').notNull(),
  status: text().notNull().default('Submitted'),
  priority: text().notNull().default('Standard'),
  note: text().notNull().default(''),
  afterPhotoUrl: text('after_photo_url'),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
})

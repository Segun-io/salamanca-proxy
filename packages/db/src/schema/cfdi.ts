import { relations } from "drizzle-orm";
import {
  index,
  json,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";

export const cfdiStamp = mysqlTable(
  "cfdi_stamp",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    sourceSystem: varchar("source_system", { length: 50 }).notNull(),
    sourceInvoiceId: varchar("source_invoice_id", { length: 255 }).notNull(),
    sourceInvoiceNumber: varchar("source_invoice_number", { length: 100 }),
    uuid: varchar("uuid", { length: 36 }),
    pacProvider: varchar("pac_provider", { length: 50 }).notNull(),
    pacId: varchar("pac_id", { length: 255 }),
    status: mysqlEnum("status", [
      "pending",
      "stamped",
      "error",
      "cancelled",
    ]).notNull(),
    xmlStorageKey: varchar("xml_storage_key", { length: 500 }),
    errorMessage: text("error_message"),
    issuerRfc: varchar("issuer_rfc", { length: 13 }).notNull(),
    issuerName: varchar("issuer_name", { length: 255 }).notNull(),
    receiverRfc: varchar("receiver_rfc", { length: 13 }).notNull(),
    receiverName: varchar("receiver_name", { length: 255 }).notNull(),
    totalAmount: varchar("total_amount", { length: 20 }).notNull(),
    currency: varchar("currency", { length: 5 }).notNull(),
    createdAt: timestamp("created_at", { fsp: 3 }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { fsp: 3 })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
    stampedAt: timestamp("stamped_at", { fsp: 3 }),
    cancelledAt: timestamp("cancelled_at", { fsp: 3 }),
  },
  (table) => [
    index("cfdi_stamp_source_idx").on(
      table.sourceSystem,
      table.sourceInvoiceId,
    ),
    index("cfdi_stamp_uuid_idx").on(table.uuid),
    index("cfdi_stamp_status_idx").on(table.status),
  ],
);

export const cfdiEvent = mysqlTable(
  "cfdi_event",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    cfdiStampId: varchar("cfdi_stamp_id", { length: 36 })
      .notNull()
      .references(() => cfdiStamp.id, { onDelete: "cascade" }),
    eventType: mysqlEnum("event_type", [
      "webhook_received",
      "stamp_requested",
      "stamp_success",
      "stamp_error",
      "xml_stored",
      "file_attached",
      "cancel_requested",
      "cancel_success",
      "cancel_error",
    ]).notNull(),
    metadata: json("metadata"),
    createdAt: timestamp("created_at", { fsp: 3 }).defaultNow().notNull(),
  },
  (table) => [index("cfdi_event_stamp_idx").on(table.cfdiStampId)],
);

export const cfdiStampRelations = relations(cfdiStamp, ({ many }) => ({
  events: many(cfdiEvent),
}));

export const cfdiEventRelations = relations(cfdiEvent, ({ one }) => ({
  stamp: one(cfdiStamp, {
    fields: [cfdiEvent.cfdiStampId],
    references: [cfdiStamp.id],
  }),
}));

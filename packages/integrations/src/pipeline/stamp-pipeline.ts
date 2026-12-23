import { db } from "@salamanca-proxy/db";
import { cfdiEvent, cfdiStamp } from "@salamanca-proxy/db/schema/cfdi";
import { eq } from "drizzle-orm";

import type { InvoiceSource, PacProvider } from "../types";
import { getStorage } from "../registry";

function generateId(): string {
  return crypto.randomUUID();
}

export interface StampPipelineInput {
  source: InvoiceSource;
  pac: PacProvider;
  entityId: string;
}

export interface StampPipelineResult {
  stampId: string;
  uuid: string;
}

async function addEvent(
  stampId: string,
  eventType: (typeof cfdiEvent.$inferInsert)["eventType"],
  metadata?: unknown,
): Promise<void> {
  await db.insert(cfdiEvent).values({
    id: generateId(),
    cfdiStampId: stampId,
    eventType,
    metadata: metadata ?? null,
  });
}

export async function executeStampPipeline(
  input: StampPipelineInput,
): Promise<StampPipelineResult> {
  const { source, pac, entityId } = input;
  const stampId = generateId();

  // 1. Fetch and map canonical invoice
  const canonical = await source.getCanonicalInvoice(entityId);

  // 2. Insert pending stamp record
  await db.insert(cfdiStamp).values({
    id: stampId,
    sourceSystem: source.name,
    sourceInvoiceId: canonical.sourceInvoiceId,
    sourceInvoiceNumber: canonical.sourceInvoiceNumber ?? null,
    pacProvider: pac.name,
    status: "pending",
    issuerRfc: canonical.issuer.rfc,
    issuerName: canonical.issuer.name,
    receiverRfc: canonical.receiver.rfc,
    receiverName: canonical.receiver.name,
    totalAmount: String(canonical.total),
    currency: canonical.currency,
  });

  await addEvent(stampId, "webhook_received", {
    sourceInvoiceId: canonical.sourceInvoiceId,
  });

  try {
    // 3. Stamp via PAC
    await addEvent(stampId, "stamp_requested");
    const result = await pac.stamp(canonical);

    await addEvent(stampId, "stamp_success", {
      uuid: result.uuid,
      pacId: result.pacId,
    });

    // 4. Store XML in MinIO
    const xmlBuffer = Buffer.from(result.xmlBase64, "base64");
    const storageKey = `cfdi/${source.name}/${result.uuid}.xml`;
    const storage = getStorage();
    await storage.uploadXml(storageKey, xmlBuffer);

    await addEvent(stampId, "xml_stored", { storageKey });

    // 5. Attach XML back to source
    await source.attachFile(
      entityId,
      `${result.uuid}.xml`,
      xmlBuffer,
    );

    await addEvent(stampId, "file_attached", {
      fileName: `${result.uuid}.xml`,
    });

    // 6. Write UUID back to source
    await source.writeBackUuid(entityId, result.uuid);

    // 7. Update stamp record
    await db
      .update(cfdiStamp)
      .set({
        status: "stamped",
        uuid: result.uuid,
        pacId: result.pacId,
        xmlStorageKey: storageKey,
        stampedAt: new Date(),
      })
      .where(eq(cfdiStamp.id, stampId));

    return { stampId, uuid: result.uuid };
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : String(error);

    await addEvent(stampId, "stamp_error", { error: errorMessage });

    await db
      .update(cfdiStamp)
      .set({
        status: "error",
        errorMessage,
      })
      .where(eq(cfdiStamp.id, stampId));

    throw error;
  }
}

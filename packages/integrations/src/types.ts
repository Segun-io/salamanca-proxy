import type { CanonicalInvoice } from "./canonical/types";

export interface WebhookPayload {
  eventType: string;
  entityId: string;
  rawBody: unknown;
}

export interface StampResult {
  uuid: string;
  pacId: string;
  xmlBase64: string;
}

export interface InvoiceSource {
  name: string;
  validateWebhook(request: Request, secret: string): Promise<boolean>;
  parseWebhook(body: unknown): WebhookPayload;
  getCanonicalInvoice(entityId: string): Promise<CanonicalInvoice>;
  attachFile(
    entityId: string,
    fileName: string,
    buffer: Buffer,
  ): Promise<void>;
  writeBackUuid(entityId: string, uuid: string): Promise<void>;
}

export interface PacProvider {
  name: string;
  stamp(invoice: CanonicalInvoice): Promise<StampResult>;
  downloadXml(pacId: string): Promise<string>;
  cancel(pacId: string, motive: string): Promise<void>;
}

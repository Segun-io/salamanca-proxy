import type { CanonicalInvoice } from "../../canonical/types";
import type { PacProvider, StampResult } from "../../types";
import { FacturamaClient } from "./client";
import { mapToFacturama } from "./mapper";

export class FacturamaProvider implements PacProvider {
  readonly name = "facturama";
  private client: FacturamaClient;

  constructor(user: string, password: string, env: "sandbox" | "production") {
    this.client = new FacturamaClient(user, password, env);
  }

  async stamp(invoice: CanonicalInvoice): Promise<StampResult> {
    const payload = mapToFacturama(invoice);
    const response = await this.client.stamp(payload);

    const xmlBase64 = await this.client.downloadXml(response.Id);

    return {
      uuid: response.Complement.TaxStamp.Uuid,
      pacId: response.Id,
      xmlBase64,
    };
  }

  async downloadXml(pacId: string): Promise<string> {
    return this.client.downloadXml(pacId);
  }

  async cancel(pacId: string, motive: string): Promise<void> {
    await this.client.cancel(pacId, motive);
  }
}

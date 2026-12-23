import type { INClient, INInvoice } from "./types";

export class InvoiceNinjaClient {
  private baseUrl: string;
  private apiToken: string;

  constructor(baseUrl: string, apiToken: string) {
    this.baseUrl = baseUrl.replace(/\/$/, "");
    this.apiToken = apiToken;
  }

  private headers(): Record<string, string> {
    return {
      "X-API-TOKEN": this.apiToken,
      "Content-Type": "application/json",
    };
  }

  async getInvoice(id: string): Promise<INInvoice> {
    const res = await fetch(`${this.baseUrl}/api/v1/invoices/${id}`, {
      headers: this.headers(),
    });
    if (!res.ok) {
      throw new Error(
        `InvoiceNinja getInvoice failed: ${res.status} ${await res.text()}`,
      );
    }
    const json = (await res.json()) as { data: INInvoice };
    return json.data;
  }

  async getClient(id: string): Promise<INClient> {
    const res = await fetch(`${this.baseUrl}/api/v1/clients/${id}`, {
      headers: this.headers(),
    });
    if (!res.ok) {
      throw new Error(
        `InvoiceNinja getClient failed: ${res.status} ${await res.text()}`,
      );
    }
    const json = (await res.json()) as { data: INClient };
    return json.data;
  }

  async uploadFile(
    invoiceId: string,
    fileName: string,
    buffer: Buffer,
  ): Promise<void> {
    const formData = new FormData();
    formData.append("_method", "PUT");
    formData.append(
      "documents[]",
      new Blob([buffer], { type: "application/xml" }),
      fileName,
    );

    const res = await fetch(
      `${this.baseUrl}/api/v1/invoices/${invoiceId}/upload`,
      {
        method: "POST",
        headers: { "X-API-TOKEN": this.apiToken },
        body: formData,
      },
    );
    if (!res.ok) {
      throw new Error(
        `InvoiceNinja uploadFile failed: ${res.status} ${await res.text()}`,
      );
    }
  }

  async updateInvoiceCustomField(
    invoiceId: string,
    field: string,
    value: string,
  ): Promise<void> {
    const res = await fetch(`${this.baseUrl}/api/v1/invoices/${invoiceId}`, {
      method: "PUT",
      headers: this.headers(),
      body: JSON.stringify({ [field]: value }),
    });
    if (!res.ok) {
      throw new Error(
        `InvoiceNinja updateCustomField failed: ${res.status} ${await res.text()}`,
      );
    }
  }
}

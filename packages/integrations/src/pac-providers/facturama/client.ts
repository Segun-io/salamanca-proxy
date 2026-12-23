import type { FacturamaRequest, FacturamaResponse } from "./types";

export class FacturamaClient {
  private baseUrl: string;
  private authHeader: string;

  constructor(user: string, password: string, env: "sandbox" | "production") {
    this.baseUrl =
      env === "sandbox"
        ? "https://apisandbox.facturama.mx"
        : "https://api.facturama.mx";
    this.authHeader = `Basic ${btoa(`${user}:${password}`)}`;
  }

  private headers(): Record<string, string> {
    return {
      Authorization: this.authHeader,
      "Content-Type": "application/json",
    };
  }

  async stamp(payload: FacturamaRequest): Promise<FacturamaResponse> {
    const res = await fetch(`${this.baseUrl}/api-lite/3/cfdis`, {
      method: "POST",
      headers: this.headers(),
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Facturama stamp failed: ${res.status} ${text}`);
    }
    return (await res.json()) as FacturamaResponse;
  }

  async downloadXml(pacId: string): Promise<string> {
    const res = await fetch(
      `${this.baseUrl}/cfdi/xml/issuedLite/${pacId}`,
      { headers: this.headers() },
    );
    if (!res.ok) {
      throw new Error(
        `Facturama downloadXml failed: ${res.status} ${await res.text()}`,
      );
    }
    const json = (await res.json()) as { Content: string };
    return json.Content;
  }

  async cancel(pacId: string, motive: string): Promise<void> {
    const res = await fetch(
      `${this.baseUrl}/api-lite/cfdis/${pacId}?motive=${encodeURIComponent(motive)}`,
      {
        method: "DELETE",
        headers: this.headers(),
      },
    );
    if (!res.ok) {
      throw new Error(
        `Facturama cancel failed: ${res.status} ${await res.text()}`,
      );
    }
  }
}

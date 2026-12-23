import { env } from "@salamanca-proxy/env/server";

import { InvoiceNinjaSource } from "./invoice-sources/invoiceninja/source";
import { FacturamaProvider } from "./pac-providers/facturama/provider";
import { MinioStorage } from "./storage/minio";

let invoiceSource: InvoiceNinjaSource | null = null;
let pacProvider: FacturamaProvider | null = null;
let storage: MinioStorage | null = null;

export function getInvoiceSource(): InvoiceNinjaSource {
  if (!invoiceSource) {
    invoiceSource = new InvoiceNinjaSource({
      baseUrl: env.INVOICENINJA_URL!,
      apiToken: env.INVOICENINJA_API_TOKEN!,
      issuerRfc: env.ISSUER_RFC!,
      issuerName: env.ISSUER_NAME!,
      issuerFiscalRegime: env.ISSUER_FISCAL_REGIME!,
      issuerExpeditionPlace: env.ISSUER_EXPEDITION_PLACE!,
    });
  }
  return invoiceSource;
}

export function getPacProvider(): FacturamaProvider {
  if (!pacProvider) {
    pacProvider = new FacturamaProvider(
      env.FACTURAMA_USER!,
      env.FACTURAMA_PASSWORD!,
      env.FACTURAMA_ENV,
    );
  }
  return pacProvider;
}

export function getStorage(): MinioStorage {
  if (!storage) {
    storage = new MinioStorage({
      endpoint: env.MINIO_ENDPOINT!,
      accessKey: env.MINIO_ACCESS_KEY!,
      secretKey: env.MINIO_SECRET_KEY!,
      bucket: env.MINIO_BUCKET,
      region: env.MINIO_REGION,
    });
  }
  return storage;
}

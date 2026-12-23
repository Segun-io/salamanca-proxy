import type {
  CanonicalInvoice,
  CanonicalLineItem,
  CanonicalTax,
} from "../../canonical/types";
import type { INClient, INInvoice } from "./types";

interface IssuerConfig {
  rfc: string;
  name: string;
  fiscalRegime: string;
  expeditionPlace: string;
}

const CURRENCY_MAP: Record<string, string> = {
  "1": "MXN",
  "2": "USD",
  "3": "EUR",
};

function mapTaxes(item: {
  tax_name1: string;
  tax_rate1: number;
  tax_name2: string;
  tax_rate2: number;
  tax_name3: string;
  tax_rate3: number;
  line_total: number;
}): CanonicalTax[] {
  const taxes: CanonicalTax[] = [];
  const base = item.line_total;

  const taxPairs = [
    { name: item.tax_name1, rate: item.tax_rate1 },
    { name: item.tax_name2, rate: item.tax_rate2 },
    { name: item.tax_name3, rate: item.tax_rate3 },
  ];

  for (const { name, rate } of taxPairs) {
    if (!name || rate === 0) continue;

    const isWithheld = name.toLowerCase().includes("ret");
    const satRate = rate / 100;

    taxes.push({
      type: isWithheld ? "withheld" : "transferred",
      tax: name.toUpperCase().includes("ISR")
        ? "001"
        : name.toUpperCase().includes("IVA")
          ? "002"
          : name.toUpperCase().includes("IEPS")
            ? "003"
            : "002",
      rate: satRate,
      base,
      amount: Math.round(base * satRate * 100) / 100,
    });
  }

  return taxes;
}

export function mapToCanonical(
  invoice: INInvoice,
  client: INClient,
  issuer: IssuerConfig,
): CanonicalInvoice {
  const items: CanonicalLineItem[] = invoice.line_items.map((item) => {
    const subtotal = Math.round(item.cost * item.quantity * 100) / 100;
    const taxes = mapTaxes(item);

    return {
      productCode: item.custom_value1 || "01010101",
      unitCode: item.custom_value2 || "E48",
      quantity: item.quantity,
      unitPrice: item.cost,
      description: item.notes || item.product_key,
      subtotal,
      taxObject: item.custom_value3 || "02",
      taxes: taxes.length > 0 ? taxes : undefined,
    };
  });

  const subtotal = items.reduce((sum, i) => sum + i.subtotal, 0);

  const allTaxes = items.flatMap((i) => i.taxes ?? []);
  const totalTransferred = allTaxes
    .filter((t) => t.type === "transferred")
    .reduce((sum, t) => sum + t.amount, 0);
  const totalWithheld = allTaxes
    .filter((t) => t.type === "withheld")
    .reduce((sum, t) => sum + t.amount, 0);

  const currency =
    CURRENCY_MAP[String(invoice.currency_id)] ||
    String(invoice.currency_id) ||
    "MXN";

  return {
    sourceSystem: "invoiceninja",
    sourceInvoiceId: invoice.id,
    sourceInvoiceNumber: invoice.number,

    date: invoice.date,
    paymentForm: invoice.custom_value1 || "99",
    paymentMethod: invoice.custom_value2 || "PUE",
    currency,
    cfdiType: "I",
    expeditionPlace: issuer.expeditionPlace,

    issuer: {
      rfc: issuer.rfc,
      name: issuer.name,
      fiscalRegime: issuer.fiscalRegime,
    },

    receiver: {
      rfc: client.vat_number,
      name: client.name,
      fiscalRegime: client.custom_value1 || "601",
      cfdiUse: client.custom_value2 || "G03",
      taxZipCode: client.custom_value3 || issuer.expeditionPlace,
    },

    items,
    subtotal: Math.round(subtotal * 100) / 100,
    discount: invoice.discount > 0 ? invoice.discount : undefined,
    totalTaxesTransferred:
      totalTransferred > 0
        ? Math.round(totalTransferred * 100) / 100
        : undefined,
    totalTaxesWithheld:
      totalWithheld > 0 ? Math.round(totalWithheld * 100) / 100 : undefined,
    total: invoice.amount,
  };
}

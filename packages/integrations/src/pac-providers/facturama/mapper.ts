import type { CanonicalInvoice } from "../../canonical/types";
import type { FacturamaItem, FacturamaRequest } from "./types";

export function mapToFacturama(
  canonical: CanonicalInvoice,
): FacturamaRequest {
  const items: FacturamaItem[] = canonical.items.map((item) => {
    const taxes =
      item.taxes?.map((tax) => ({
        Name: tax.tax === "001" ? "ISR" : tax.tax === "002" ? "IVA" : "IEPS",
        Rate: tax.rate,
        Base: tax.base,
        Total: tax.amount,
        IsRetention: tax.type === "withheld",
      })) ?? [];

    const taxTotal = taxes.reduce(
      (sum, t) => sum + (t.IsRetention ? -t.Total : t.Total),
      0,
    );

    return {
      ProductCode: item.productCode,
      UnitCode: item.unitCode,
      Unit: "Pieza",
      Description: item.description,
      Quantity: item.quantity,
      UnitPrice: item.unitPrice,
      Subtotal: item.subtotal,
      TaxObject: item.taxObject,
      Taxes: taxes.length > 0 ? taxes : undefined,
      Total: Math.round((item.subtotal + taxTotal) * 100) / 100,
    };
  });

  return {
    Receiver: {
      Rfc: canonical.receiver.rfc,
      Name: canonical.receiver.name,
      CfdiUse: canonical.receiver.cfdiUse,
      FiscalRegime: canonical.receiver.fiscalRegime,
      TaxZipCode: canonical.receiver.taxZipCode,
    },
    CfdiType: canonical.cfdiType,
    NameId: "1",
    ExpeditionPlace: canonical.expeditionPlace,
    PaymentForm: canonical.paymentForm,
    PaymentMethod: canonical.paymentMethod,
    Currency: canonical.currency,
    Date: canonical.date,
    Items: items,
  };
}

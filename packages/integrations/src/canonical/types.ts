export interface CanonicalInvoice {
  sourceSystem: string;
  sourceInvoiceId: string;
  sourceInvoiceNumber?: string;

  date: string;
  paymentForm: string;
  paymentMethod: string;
  currency: string;
  cfdiType: string;
  expeditionPlace: string;

  issuer: {
    rfc: string;
    name: string;
    fiscalRegime: string;
  };

  receiver: {
    rfc: string;
    name: string;
    fiscalRegime: string;
    cfdiUse: string;
    taxZipCode: string;
  };

  items: CanonicalLineItem[];

  subtotal: number;
  discount?: number;
  totalTaxesTransferred?: number;
  totalTaxesWithheld?: number;
  total: number;
}

export interface CanonicalLineItem {
  productCode: string;
  unitCode: string;
  quantity: number;
  unitPrice: number;
  description: string;
  subtotal: number;
  taxObject: string;
  taxes?: CanonicalTax[];
}

export interface CanonicalTax {
  type: "transferred" | "withheld";
  tax: string;
  rate: number;
  base: number;
  amount: number;
}

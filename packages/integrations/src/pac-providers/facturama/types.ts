export interface FacturamaRequest {
  Receiver: {
    Rfc: string;
    Name: string;
    CfdiUse: string;
    FiscalRegime: string;
    TaxZipCode: string;
  };
  CfdiType: string;
  NameId: string;
  ExpeditionPlace: string;
  PaymentForm: string;
  PaymentMethod: string;
  Currency: string;
  Date: string;
  Items: FacturamaItem[];
}

export interface FacturamaItem {
  ProductCode: string;
  UnitCode: string;
  Unit: string;
  Description: string;
  IdentificationNumber?: string;
  Quantity: number;
  UnitPrice: number;
  Subtotal: number;
  TaxObject: string;
  Taxes?: FacturamaTax[];
  Total: number;
}

export interface FacturamaTax {
  Name: string;
  Rate: number;
  Base: number;
  Total: number;
  IsRetention: boolean;
}

export interface FacturamaResponse {
  Id: string;
  Complement: {
    TaxStamp: {
      Uuid: string;
      Date: string;
      CfdiSign: string;
      SatCertNumber: string;
      SatSign: string;
      RfcProvCertif: string;
    };
  };
  [key: string]: unknown;
}

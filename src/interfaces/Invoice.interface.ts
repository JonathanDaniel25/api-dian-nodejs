// src/interfaces/Invoice.interface.ts

export interface TaxTotal {
  taxId: string;   // Ej: '01' para IVA
  percent: string; // Ej: '19.00'
  taxAmount: string;
  taxableAmount: string;
}

export interface InvoiceLine {
  id: number;
  description: string;
  quantity: string;
  priceAmount: string; // Precio unitario
  lineExtensionAmount: string; // Total linea
  taxTotals: TaxTotal[];
}

export interface InvoiceModel {
  invoiceNumber: string; // SETP9900001
  issueDate: string;     // YYYY-MM-DD
  issueTime: string;     // HH:mm:ss-05:00
  totalAmount: string;   // Valor a Pagar
  lineExtensionAmount: string; // Subtotal sin impuestos
  taxExclusiveAmount: string;  // Base imponible
  taxInclusiveAmount: string;  // Total con impuestos
  
  companyNit: string;    // Tu NIT
  clientNit: string;     // NIT Cliente
  techKey: string;       // Clave Técnica DIAN
  environment: '1' | '2'; // 1=Prod, 2=Pruebas
  
  lines: InvoiceLine[];
}
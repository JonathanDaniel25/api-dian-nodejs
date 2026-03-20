import type { InvoiceModel } from "../interfaces/Invoice.interface.ts";

export const buildInvoiceXml = (data: InvoiceModel, cufe: string): string => {
  // Nota: En producción usa una librería como 'xmlbuilder2' para escapar caracteres especiales (&, <, >)
  // Aquí usamos template literals para claridad educativa.
  
  return `<?xml version="1.0" encoding="UTF-8"?>
<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2" 
         xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2" 
         xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2"
         xmlns:ext="urn:oasis:names:specification:ubl:schema:xsd:CommonExtensionComponents-2">
    <ext:UBLExtensions>
        <ext:UBLExtension>
            <ext:ExtensionContent></ext:ExtensionContent>
        </ext:UBLExtension>
    </ext:UBLExtensions>
    <cbc:UBLVersionID>UBL 2.1</cbc:UBLVersionID>
    <cbc:CustomizationID>10</cbc:CustomizationID>
    <cbc:ProfileID>DIAN 2.1: Factura Electrónica de Venta</cbc:ProfileID>
    <cbc:ID>${data.invoiceNumber}</cbc:ID>
    <cbc:UUID schemeName="CUFE-SHA384">${cufe}</cbc:UUID>
    <cbc:IssueDate>${data.issueDate}</cbc:IssueDate>
    <cbc:IssueTime>${data.issueTime}</cbc:IssueTime>
    
    <cac:AccountingSupplierParty>
        <cac:Party>
            <cac:PartyTaxScheme>
                <cbc:RegistrationName>TU EMPRESA S.A.S</cbc:RegistrationName>
                <cbc:CompanyID schemeID="31" schemeName="31">${data.companyNit}</cbc:CompanyID>
                <cac:TaxScheme>
                    <cbc:ID>01</cbc:ID>
                    <cbc:Name>IVA</cbc:Name>
                </cac:TaxScheme>
            </cac:PartyTaxScheme>
        </cac:Party>
    </cac:AccountingSupplierParty>
    
    <cac:LegalMonetaryTotal>
        <cbc:LineExtensionAmount currencyID="COP">${data.lineExtensionAmount}</cbc:LineExtensionAmount>
        <cbc:TaxExclusiveAmount currencyID="COP">${data.taxExclusiveAmount}</cbc:TaxExclusiveAmount>
        <cbc:TaxInclusiveAmount currencyID="COP">${data.taxInclusiveAmount}</cbc:TaxInclusiveAmount>
        <cbc:PayableAmount currencyID="COP">${data.totalAmount}</cbc:PayableAmount>
    </cac:LegalMonetaryTotal>
</Invoice>`;
};
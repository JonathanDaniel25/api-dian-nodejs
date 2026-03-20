import * as crypto from 'crypto';
import type { InvoiceModel } from '../interfaces/Invoice.interface.js';

export const calculateCUFE = (invoice: InvoiceModel): string => {
  /**
   * El CUFE se construye concatenando:
   * NumFac + FecFac + HorFac + ValFac + CodImp1 + ValImp1 + CodImp2 + ValImp2 ... + NitOfe + NumAdq + ClvTec + TipoAmb
   */
  const chain = 
    invoice.invoiceNumber +
    invoice.issueDate +
    invoice.issueTime.split('-')[0] + // Solo HH:mm:ss
    invoice.totalAmount +
    "01" + invoice.taxExclusiveAmount + // Ejemplo con IVA (01)
    "04" + "0.00" +                    // Ejemplo con INC (04) si no aplica
    "03" + "0.00" +                    // Ejemplo con ICA (03) si no aplica
    invoice.totalAmount +              // ValTot
    invoice.companyNit +
    invoice.clientNit +
    invoice.techKey +
    invoice.environment;

  // Hash SHA-384
  return crypto.createHash('sha384').update(chain).digest('hex');
};
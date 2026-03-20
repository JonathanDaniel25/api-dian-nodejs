// src/index.ts
import { SignerService } from './services/Signer.service.js';
import { buildInvoiceXml } from './templates/Invoice.template.js';
import type { InvoiceModel } from './interfaces/Invoice.interface.ts';
import { calculateCUFE } from './utils/cufe.js'; // (Asume que migraste el JS a TS similarmente)
import { compressXML } from './utils/zip.js';    // (Idem)
import { DianClient } from './services/DianClients.js'; // (Idem)
import * as dotenv from 'dotenv';
import * as path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config();

const run = async () => {
    try {
        // 1. Datos de Prueba (Tipados)
        const invoice: InvoiceModel = {
            invoiceNumber: 'SETP9900001',
            issueDate: '2026-03-20',
            issueTime: '12:00:00-05:00',
            totalAmount: '11900.00',
            lineExtensionAmount: '10000.00',
            taxExclusiveAmount: '10000.00',
            taxInclusiveAmount: '11900.00',
            companyNit: '1035918111',
            clientNit: '1035918111',
            techKey: 'fc8eac422eba16e22ffd8c6f94b3f40a6e38162c', // Clave técnica ejemplo
            environment: '2', // Pruebas
            lines: []
        };

        // 2. Calcular CUFE
        // Nota: Debes adaptar el calculador de CUFE para aceptar la interfaz InvoiceModel
        const cufe = calculateCUFE(invoice); 
        console.log('✅ CUFE Generado:', cufe);

        // 3. Crear XML
        const xmlUnsigned = buildInvoiceXml(invoice, cufe);

        // 4. Firmar
        const p12Path = path.join(`${process.env.PATH_BASE}/${process.env.COMPANY_NAME}.p12`);
        console.log('🔐 Cargando certificado desde:', p12Path);
        const signer = new SignerService(p12Path, process.env.CERT_PASSWORD || '1234');
        console.log('🔐 Certificado cargado correctamente, procediendo a firmar...', signer);
        const xmlSigned = signer.sign(xmlUnsigned);
        console.log('✅ XML Firmado correctamente');

        // 5. Comprimir y Enviar
        const zipBuffer = compressXML(invoice.invoiceNumber, xmlSigned);
        const dianClient = new DianClient('habilitacion');
        
        console.log('🚀 Enviando a la DIAN...');
        const response = await dianClient.sendBill(invoice.invoiceNumber, zipBuffer);
        
        console.log('📡 Respuesta DIAN:', JSON.stringify(response, null, 2));

    } catch (error) {
        console.error('❌ Error:', error);
    }
};

run();
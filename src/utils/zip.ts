import AdmZip from 'adm-zip';

export const compressXML = (fileName: string, xmlContent: string): string => {
  const zip = new AdmZip();
  // El archivo dentro del zip debe llamarse igual que el zip (regla DIAN)
  zip.addFile(`${fileName}.xml`, Buffer.from(xmlContent, 'utf-8'));
  
  // Retornamos en Base64 porque el Web Service SOAP lo recibe así
  return zip.toBuffer().toString('base64');
};
// src/services/Signer.service.ts
import { SignedXml } from 'xml-crypto';
import forge from 'node-forge';
import { DOMParser } from '@xmldom/xmldom';
import { v4 as uuidv4 } from 'uuid';
import * as fs from 'fs';

export class SignerService {
  private privateKey: string;
  private certPem: string;

  constructor(p12Path: string, password: string) {
    const p12Buffer = fs.readFileSync(p12Path, 'binary');
    const p12Asn1 = forge.asn1.fromDer(p12Buffer);
    const p12 = forge.pkcs12.pkcs12FromAsn1(p12Asn1, password);

    // CORRECCIÓN 1: Casting a 'string' para los OIDs de forge ts(2538)
    const keyBags = p12.getBags({ 
        bagType: forge.pki.oids.pkcs8ShroudedKeyBag as string 
    })[forge.pki.oids.pkcs8ShroudedKeyBag as string];
    
    const certBags = p12.getBags({ 
        bagType: forge.pki.oids.certBag as string 
    })[forge.pki.oids.certBag as string];

    if (!keyBags?.[0] || !certBags?.[0]) {
        throw new Error("Llave o certificado no encontrados en el archivo .p12");
    }

    this.privateKey = forge.pki.privateKeyToPem(keyBags[0].key as forge.pki.PrivateKey);
    this.certPem = forge.pki.certificateToPem(certBags[0].cert as forge.pki.Certificate);
  }

  private getCertMetadata() {
    const cert = forge.pki.certificateFromPem(this.certPem);
    const der = forge.asn1.toDer(forge.pki.certificateToAsn1(cert)).getBytes();
    
    const md = forge.md.sha256.create();
    md.update(der);
    
    return {
      digest: forge.util.encode64(md.digest().getBytes()),
      serial: cert.serialNumber,
      issuer: cert.issuer.attributes
        .map(a => `${a.shortName || a.name}=${a.value}`)
        .reverse()
        .join(',')
    };
  }

  public sign(xml: string): string {
    const meta = this.getCertMetadata();
    
    const sId = `Signature-${uuidv4()}`;
    const spId = `SignedProperties-${uuidv4()}`;

    // Crear SignedXml con la clave privada en las opciones
    const sig = new SignedXml({
      privateKey: this.privateKey,
      signatureAlgorithm: "http://www.w3.org/2001/04/xmldsig-more#rsa-sha256",
      canonicalizationAlgorithm: "http://www.w3.org/TR/2001/REC-xml-c14n-20010315"
    });

    const xadesObject = `
      <ds:Object xmlns:xades="http://uri.etsi.org/01903/v1.3.2#">
        <xades:QualifyingProperties Target="#${sId}">
          <xades:SignedProperties Id="${spId}">
            <xades:SignedSignatureProperties>
              <xades:SigningTime>${new Date().toISOString()}</xades:SigningTime>
              <xades:SigningCertificate>
                <xades:Cert>
                  <xades:CertDigest>
                    <ds:DigestMethod Algorithm="http://www.w3.org/2001/04/xmlenc#sha256"/>
                    <ds:DigestValue>${meta.digest}</ds:DigestValue>
                  </xades:CertDigest>
                  <xades:IssuerSerial>
                    <ds:X509IssuerName>${meta.issuer}</ds:X509IssuerName>
                    <ds:X509SerialNumber>${parseInt(meta.serial, 16)}</ds:X509SerialNumber>
                  </xades:IssuerSerial>
                </xades:Cert>
              </xades:SigningCertificate>
            </xades:SignedSignatureProperties>
          </xades:SignedProperties>
        </xades:QualifyingProperties>
      </ds:Object>`.trim();

    // Solo agregar la referencia al documento principal
    sig.addReference({
      xpath: "//*[local-name(.)='Invoice']",
      transforms: [
        "http://www.w3.org/2000/09/xmldsig#enveloped-signature", 
        "http://www.w3.org/TR/2001/REC-xml-c14n-20010315"
      ],
      digestAlgorithm: "http://www.w3.org/2001/04/xmlenc#sha256"
    });

    // Configurar el KeyInfo con el certificado
    (sig as any).getKeyInfoContent = () => {
      const certBase64 = this.certPem
        .replace(/-----BEGIN CERTIFICATE-----/g, '')
        .replace(/-----END CERTIFICATE-----/g, '')
        .replace(/\r/g, '')
        .replace(/\n/g, '');
      return `<ds:X509Data><ds:X509Certificate>${certBase64}</ds:X509Certificate></ds:X509Data>`;
    };

    // Computar la firma
    sig.computeSignature(xml, {
      location: { 
        reference: "//*[local-name(.)='ExtensionContent']", 
        action: "append" 
      },
      attrs: { Id: sId },
      existingPrefixes: {
        ds: 'http://www.w3.org/2000/09/xmldsig#'
      }
    });

    // Insertar el objeto XAdES manualmente después de la firma
    let signedXml = sig.getSignedXml();
    signedXml = signedXml.replace('</ds:Signature>', `${xadesObject}</ds:Signature>`);

    return signedXml;
  }
}
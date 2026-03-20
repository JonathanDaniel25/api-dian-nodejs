import axios from 'axios';

export class DianClient {
  private url: string;

  constructor(env: 'habilitacion' | 'produccion' = 'habilitacion') {
    this.url = env === 'habilitacion' 
      ? 'https://vpfe-hab.dian.gov.co/WcfDianCustomerServices.svc'
      : 'https://vpfe.dian.gov.co/WcfDianCustomerServices.svc';
  }

  public async sendBill(fileName: string, zipBase64: string): Promise<any> {
    const soapEnvelope = `
      <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:wcf="http://wcf.dian.colombia">
        <soapenv:Header/>
        <soapenv:Body>
          <wcf:SendBillSync>
            <wcf:fileName>${fileName}.zip</wcf:fileName>
            <wcf:contentFile>${zipBase64}</wcf:contentFile>
          </wcf:SendBillSync>
        </soapenv:Body>
      </soapenv:Envelope>`.trim();

    console.log('📡 Enviando SOAP a la DIAN:\n', soapEnvelope);
    const response = await axios.post(this.url, soapEnvelope, {
      headers: {
        'Content-Type': 'application/soap+xml; charset=utf-8',
        'SOAPAction': 'http://wcf.dian.colombia/IWcfDianCustomerServices/SendBillSync'
      }
    });

    return response.data;
  }
}
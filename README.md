
---

# 🇨🇴 DIAN Electronic Invoicing Backend (Node.js + TypeScript)

Este proyecto es un motor de facturación electrónica para Colombia, diseñado para procesar datos de ventas, generar archivos XML bajo el estándar **UBL 2.1**, firmarlos digitalmente con **XAdES-BES** y transmitirlos a la **DIAN**.

## 🚀 Estado del Proyecto

Actualmente, el backend cuenta con la infraestructura base completa:

* **Tipado Estricto:** Interfaces definidas para asegurar la integridad de los datos.
* **Motor de Firma:** Implementación dinámica para certificados `.p12`.
* **Generador de XML:** Plantilla base para Factura de Venta.
* **Comunicación:** Cliente SOAP listo para entornos de Habilitación y Producción.

---

## 🛠️ Tecnologías y Dependencias

* **Entorno:** Node.js 20+ con **ESM (ECMAScript Modules)**.
* **Lenguaje:** TypeScript 5.x (Configuración `NodeNext`).
* **Criptografía:** `node-forge` (Lectura de certificados) y `xml-crypto` (Firma digital).
* **Red:** `axios` (Peticiones SOAP).
* **Utilidades:** `adm-zip` (Compresión), `uuid` (Identificadores únicos), `dotenv` (Variables de entorno).

---

## 📁 Estructura del Código

| Carpeta / Archivo | Función |
| --- | --- |
| `src/index.ts` | **Orquestador:** Coordina el flujo desde que llegan los datos hasta el envío. |
| `src/interfaces/` | **Contratos:** Define `InvoiceModel` para evitar errores de datos faltantes. |
| `src/services/Signer.service.ts` | **Seguridad:** Extrae metadatos del `.p12` y aplica la firma XAdES-BES. |
| `src/services/DianClient.ts` | **Conexión:** Gestiona el sobre SOAP y el envío a los servidores de la DIAN. |
| `src/templates/` | **Constructor:** Transforma objetos JSON en el XML legal requerido. |
| `src/utils/cufe.ts` | **Identidad:** Genera la huella digital (CUFE) mediante SHA-384. |
| `src/utils/zip.ts` | **Empaque:** Comprime el XML firmado antes de la transmisión. |

---

## 🔄 Flujo de Funcionamiento

1. **Entrada:** Se recibe un objeto con los datos de la factura.
2. **Identificación:** Se calcula el **CUFE** concatenando valores técnicos.
3. **Maquetación:** Se genera el XML "en bruto".
4. **Blindaje:** El `SignerService` inyecta la firma digital dentro del XML.
5. **Compresión:** El XML se convierte en un archivo `.zip` codificado en **Base64**.
6. **Transmisión:** Se envía a la DIAN y se espera la respuesta sincrónica.

---

## 🔐 El Certificado Digital (.p12)

**Notas Críticas de Seguridad:**

* El archivo `.p12` **nunca** debe estar en el frontend ni subirse a repositorios públicos (GitHub/GitLab).
* El backend extrae dinámicamente el `DigestValue`, el `SerialNumber` y el `X509IssuerName` para construir el bloque de firma legal.
* **Error común:** Si la contraseña es incorrecta o el certificado está vencido, el `SignerService` lanzará una excepción inmediata.

---

## ⚠️ Posibles Errores y Soluciones

* **`ts(1295)` o `ts(1484)`:** Errores de TypeScript relacionados con ESM. Resueltos usando `import type` y extensiones `.js` en los imports.
* **Rechazo de Firma (Digest Mismatch):** Ocurre si el XML se modifica *después* de haber sido firmado. El proceso debe ser: Firmar -> Comprimir -> Enviar.
* **Error de SOAP Action:** La DIAN es muy estricta con los headers. Si el `SOAPAction` en `DianClient` no coincide exactamente con el WSDL, la petición fallará con error 404 o 500.

---

## ⚙️ Configuración Requerida

Crea un archivo `.env` en la raíz:

```env
CERT_PASSWORD=tu_contraseña_aqui
DIAN_ENV=habilitacion # o produccion
COMPANY_NIT=900123456

```

## 📋 Próximos Pasos

* [ ] **Response Parser:** Implementar la lógica para leer el `ApplicationResponse` de la DIAN.
* [ ] **Manejo de Notas Crédito/Débito:** Reutilizar el `SignerService` para otros documentos.
* [ ] **Almacenamiento:** Guardar los XML firmados y las respuestas en una base de datos o S3.

---

**Desarrollado con enfoque en seguridad y estándares DIAN 2026.**

---
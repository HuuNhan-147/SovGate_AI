// backend/services/DigitalSignatureAdapter.js
// Phase 6 — Adapter Ký số Sovereign AI (SandboxSealAdapter | VnptSmartCaAdapter — VNPT SmartCA Ready)
// Không dùng USB Token; tự động chuyển sang VNPT SmartCA khi có cấu hình môi trường hợp lệ.

import crypto from 'crypto';
import axios from 'axios';

function getSealSecret() {
  const configured = (process.env.CREDENTIAL_SEAL_SECRET || process.env.AUDIT_ANCHOR_SECRET || '').trim();
  if (configured) return configured;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('CREDENTIAL_SEAL_SECRET bắt buộc phải cấu hình trên môi trường production.');
  }
  return 'dev_local_sandbox_seal_secret_change_in_prod';
}

export class SandboxSealAdapter {
  static get providerName() {
    return 'SANDBOX_SEAL';
  }

  static async sign({ tenantCode, caseCode, recordHash, signerName }) {
    const issuedAt = new Date().toISOString();
    const payload = `${tenantCode}|${caseCode}|${recordHash}|${issuedAt}`;
    const sealSignature = crypto.createHmac('sha256', getSealSecret()).update(payload).digest('hex');
    const sealCode = `SOVSEAL-${tenantCode.toUpperCase().slice(0, 4)}-${sealSignature.slice(0, 10).toUpperCase()}`;

    return {
      provider: 'SANDBOX_SEAL',
      mode: 'DEMO_SANDBOX',
      label: 'Con dấu xác thực điện tử Sandbox (Sẵn sàng VNPT SmartCA)',
      sealCode,
      sealSignature,
      signerName: signerName || 'Cán bộ phê duyệt',
      issuedAt,
    };
  }
}

export class VnptSmartCaAdapter {
  static get providerName() {
    return 'VNPT_SMARTCA';
  }

  static isConfigured() {
    return (
      String(process.env.VNPT_SMARTCA_ENABLED || '').toLowerCase() === 'true' &&
      Boolean(process.env.VNPT_SMARTCA_ENDPOINT?.trim()) &&
      Boolean(process.env.VNPT_SMARTCA_API_KEY?.trim())
    );
  }

  static async sign({ tenantCode, caseCode, recordHash, signerName }) {
    const endpoint = process.env.VNPT_SMARTCA_ENDPOINT.trim();
    const apiKey = process.env.VNPT_SMARTCA_API_KEY.trim();

    const response = await axios.post(
      endpoint,
      {
        tenantCode,
        documentRef: caseCode,
        documentDigestSha256: recordHash,
        digestAlgorithm: 'SHA-256',
        signatureFormat: 'PAdES-B-T',
        signerDisplayName: signerName || 'Lãnh đạo đơn vị',
      },
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        timeout: 10000,
      }
    );

    const data = response.data || {};
    return {
      provider: 'VNPT_SMARTCA',
      mode: 'PRODUCTION_SOVEREIGN',
      label: 'Chữ ký số từ xa VNPT SmartCA (PAdES/PKCS#7)',
      transactionId: data.transactionId || data.tranId || `SMARTCA-${Date.now()}`,
      certificateSerial: data.certificateSerial || data.certSerial || 'VNPT-CA-ORG',
      signerName: signerName || 'Lãnh đạo đơn vị',
      issuedAt: new Date().toISOString(),
    };
  }
}

export class DigitalSignatureAdapter {
  static async signDocument(params) {
    if (VnptSmartCaAdapter.isConfigured()) {
      try {
        return await VnptSmartCaAdapter.sign(params);
      } catch (err) {
        // P1: Fail-Closed trên môi trường production (tuyệt đối không hạ cấp im lặng từ chữ ký số pháp lý sang Sandbox)
        if (process.env.NODE_ENV === 'production') {
          throw new Error(`VNPT SmartCA ký số thất bại trên môi trường production: ${err.message}`);
        }
        console.warn('[DigitalSignatureAdapter] VNPT SmartCA lỗi/timeout (dev/sandbox), chuyển sang SandboxSealAdapter:', err.message);
      }
    }
    return SandboxSealAdapter.sign(params);
  }
}

export default DigitalSignatureAdapter;

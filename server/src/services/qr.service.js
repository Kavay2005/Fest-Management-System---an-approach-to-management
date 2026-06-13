import QRCode from "qrcode";
import crypto from "crypto";

export function createQrToken(payload = {}) {
  const random = crypto.randomBytes(8).toString("hex");
  return `${payload.eventId || "evt"}-${payload.userId || "usr"}-${Date.now()}-${random}`;
}

export async function tokenToQrDataUrl(token) {
  return QRCode.toDataURL(token, { width: 220, margin: 1 });
}


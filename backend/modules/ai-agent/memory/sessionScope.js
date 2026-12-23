// backend/modules/ai-agent/memory/sessionScope.js
// Cô lập RAM session theo 3 lớp: `${tenantCode}::${owner}::${sessionId}` (Phase 3 Strict Tenant Isolation).
// Tương thích ngược nếu caller cũ không truyền tenantCode -> `${owner}::${sessionId}`.

export function scopeSessionId(user, sessionId, tenantCode = null) {
  const raw = sessionId ? String(sessionId) : '';
  const owner = user?.studentCode || user?.username || user?.id || null;
  const tenant = tenantCode ? String(tenantCode).trim().toLowerCase() : (user?.tenantCode ? String(user.tenantCode).trim().toLowerCase() : null);

  if (!owner) return raw || null;

  const prefix = tenant ? `${tenant}::${owner}::` : `${owner}::`;
  if (!raw) return `${prefix}sess_${Date.now()}`;
  // Idempotent: tránh lặp tiền tố nếu client gửi lại sessionId đã scope
  return raw.startsWith(prefix) ? raw : `${prefix}${raw}`;
}

export default { scopeSessionId };

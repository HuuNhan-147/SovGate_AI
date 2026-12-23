// backend/middlewares/authMiddleware.js
// Middleware xác thực danh tính JWT và bảo vệ ranh giới thẩm quyền (Security Boundary)

import jwt from 'jsonwebtoken';

/**
 * Trích xuất và xác thực Token JWT từ Header
 * Hỗ trợ Graceful Demo Fallback cho môi trường kiểm thử Hackathon 90s
 */
export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const jwtSecret = process.env.JWT_SECRET || (process.env.NODE_ENV === 'production' ? null : 'eduref_local_demo_secret_change_me');

  if (!jwtSecret) {
    return res.status(500).json({ success: false, message: 'Máy chủ chưa cấu hình JWT_SECRET.' });
  }

  // 1. Trường hợp có Bearer Token chính thức
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      const decoded = jwt.verify(token, jwtSecret);
      req.user = decoded; // { id, role, studentCode, username, fullName }
      return next();
    } catch (err) {
      return res.status(403).json({
        success: false,
        message: 'Mã xác thực không hợp lệ hoặc đã hết hạn. Vui lòng đăng nhập lại.',
        error: err.message,
      });
    }
  }

  // Thiếu token xác thực
  return res.status(401).json({
    success: false,
    message: 'Yêu cầu xác thực: Vui lòng đăng nhập và cung cấp Bearer Token hợp lệ.',
  });
};

/**
 * Rào chắn phân quyền: Chỉ cho phép các roles được chỉ định
 */
export const requireRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      const currentRole = req.user?.role || 'ANONYMOUS';
      console.warn(`🚨 [SecurityBoundary] Chặn truy cập trái phép: Role [${currentRole}] cố gắng thực hiện hành động yêu cầu [${allowedRoles.join(', ')}]`);
      return res.status(403).json({
        success: false,
        message: `Từ chối truy cập: Thao tác này yêu cầu quyền [${allowedRoles.join(', ')}]. Vai trò hiện tại của bạn là [${currentRole}].`,
        requiredRoles: allowedRoles,
        currentRole,
      });
    }
    next();
  };
};

/**
 * Chốt chặn dành riêng cho Cán bộ Phòng Đào tạo và Lãnh đạo
 */
export const requireStaffOrDean = requireRoles('STAFF', 'DEAN', 'ADMIN');

/**
 * Chốt chặn cô lập Multi-Tenant nghiêm ngặt (Strict Tenant Isolation — Nghị định 13/2023/NĐ-CP)
 * Chặn tuyệt đối truy cập Cross-Tenant IDOR/BOLA trên các endpoint /api/tenants/:tenantCode/*
 */
export const requireTenantAccess = (req, res, next) => {
  const requestedTenant = String(req.params?.tenantCode || '').trim().toLowerCase();
  if (!requestedTenant) {
    return res.status(400).json({
      success: false,
      message: 'Thiếu mã đơn vị (tenantCode) hợp lệ trong đường dẫn.',
    });
  }

  const user = req.user;
  if (!user) {
    return res.status(401).json({
      success: false,
      message: 'Yêu cầu xác thực trước khi truy cập dữ liệu đơn vị.',
    });
  }

  // Platform ADMIN được phép quản trị đa đơn vị
  if (user.role === 'ADMIN') {
    req.tenantCode = requestedTenant;
    return next();
  }

  const userTenant = user.tenantCode ? String(user.tenantCode).trim().toLowerCase() : null;
  const allowedTenants = Array.isArray(user.allowedTenants)
    ? user.allowedTenants.map((t) => String(t).trim().toLowerCase())
    : [];

  const hasAccess =
    (userTenant && userTenant === requestedTenant) ||
    allowedTenants.includes('*') ||
    allowedTenants.includes(requestedTenant);

  if (!hasAccess) {
    console.warn(
      `🚨 [SecurityBoundary][Cross-Tenant] Chặn truy cập trái phép: user=${user.username || user.studentCode || user.id} (role=${user.role}, tenant=${userTenant || 'UNKNOWN'}) cố gắng truy cập tenant=${requestedTenant} tại ${req.method} ${req.originalUrl}`
    );
    return res.status(403).json({
      success: false,
      code: 'CROSS_TENANT_FORBIDDEN',
      message: `Từ chối truy cập chéo đơn vị (Nghị định 13): Tài khoản thuộc đơn vị [${userTenant || 'không xác định'}] không được phép truy cập tài nguyên của đơn vị [${requestedTenant}].`,
    });
  }

  req.tenantCode = requestedTenant;
  return next();
};

export default {
  authenticateToken,
  requireRoles,
  requireStaffOrDean,
  requireTenantAccess,
};

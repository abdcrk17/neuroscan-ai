const { activityLogs } = require("../Config/db");

function requestIp(req) {
  return (
    req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
    req.socket?.remoteAddress ||
    req.ip ||
    "unknown"
  );
}

async function logActivity(req, action, details = {}) {
  try {
    await activityLogs.insertOne({
      action,
      userId: req.auth?.id || details.userId || null,
      role: req.auth?.role || details.role || null,
      name:
        details.name ||
        `${req.user?.prenom || ""} ${req.user?.nom || ""}`.trim() ||
        null,
      email: details.email || req.user?.email || null,
      ip: requestIp(req),
      path: req.originalUrl,
      method: req.method,
      details,
      createdAt: new Date(),
    });
  } catch (_error) {}
}

module.exports = { logActivity, requestIp };

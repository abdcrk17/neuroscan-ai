const jwt = require("jsonwebtoken");
const { ObjectId } = require("mongodb");
const { user, medec, bans } = require("../Config/db");
const { requestIp } = require("../utils/activity");

module.exports = async function auth(req, res, next) {
  try {
    const cookieName = process.env.USER_COOKIE_ONE || "user_access_token";
    const bearer = req.headers.authorization?.replace(/^Bearer\s+/i, "");
    const token = req.cookies[cookieName] || bearer;

    if (!token) {
      return res.status(401).json({ message: "Authentification requise" });
    }

    const payload = jwt.verify(token, process.env.SECRET_CODE);
    const collection = payload.role === "medecin" ? medec : user;
    const account = await collection.findOne(
      { _id: new ObjectId(payload.id) },
      { projection: { password: 0 } },
    );

    if (!account) {
      return res.status(401).json({ message: "Session invalide" });
    }

    const ip = requestIp(req);
    const blocked = await bans.findOne({
      active: true,
      $or: [
        { type: "ip", value: ip },
        { type: "user", value: payload.id },
        { type: "email", value: account.email },
      ],
    });
    if (blocked) {
      return res.status(403).json({ message: "Compte ou adresse IP bloqué" });
    }

    req.auth = payload;
    req.user = { ...account, role: payload.role };
    next();
  } catch (error) {
    return res.status(401).json({ message: "Session expirée ou invalide" });
  }
};

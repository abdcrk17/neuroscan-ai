const userModel = require("../model/userModel");
const user = new userModel();

const USER_COOKIE_ONE = process.env.USER_COOKIE_ONE;
const USER_COOKIE_TWO = process.env.USER_COOKIE_TWO;
const { logActivity, requestIp } = require("../../../utils/activity");
const cookieOptions = {
  sameSite: "Lax",
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  expires: new Date(Date.now() + 24 * 60 * 60 * 1000),
};

class userController {
  //patients registration
  async patientRegister(req, res) {
    try {
      const result = await user.patientRegister(req.body);
      if (result.success) {
        return res.status(result.status).json({ message: result.message });
      } else {
        return res.status(result.status).json({ message: result.message });
      }
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Internal server error" });
    }
  }

  //doctors registration
  async docRegister(req, res) {
    try {
      const result = await user.docRegister(req.body);
      if (result.success) {
        return res.status(result.status).json({ message: result.message });
      } else {
        return res.status(result.status).json({ message: result.message });
      }
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Internal server error" });
    }
  }

  //patients login
  async patientLogin(req, res) {
    try {
      const result = await user.patientLogin({ ...req.body, ip: requestIp(req) });
      if (!result.success) {
        return res.status(result.status).json({ message: result.message });
      } else {
        res.cookie(USER_COOKIE_ONE, result.token, cookieOptions);
        res.cookie(
          USER_COOKIE_TWO,
          JSON.stringify(result.result),
          cookieOptions,
        );
      }

      await logActivity(req, "LOGIN", {
        userId: result.result?._id?.toString(),
        role: "patient",
        name: `${result.result?.prenom || ""} ${result.result?.nom || ""}`.trim(),
        email: result.result?.email,
      });
      return res
        .status(result.status)
        .json({ message: result.message, user: result.result });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Internal server error" });
    }
  }

  //doctors login
  async docLogin(req, res) {
    try {
      const result = await user.docLogin({ ...req.body, ip: requestIp(req) });
      if (!result.success) {
        return res.status(result.status).json({ message: result.message });
      } else {
        res.cookie(USER_COOKIE_ONE, result.token, cookieOptions);
        res.cookie(
          USER_COOKIE_TWO,
          JSON.stringify(result.result),
          cookieOptions,
        );
      }

      await logActivity(req, "LOGIN", {
        userId: result.result?._id?.toString(),
        role: "medecin",
        name: `${result.result?.prenom || ""} ${result.result?.nom || ""}`.trim(),
        email: result.result?.email,
      });
      return res
        .status(result.status)
        .json({ message: result.message, user: result.result });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Internal server error" });
    }
  }

  //logout
  async logout(req, res) {
    try {
      await logActivity(req, "LOGOUT");
      res.clearCookie(USER_COOKIE_ONE);
      res.clearCookie(USER_COOKIE_TWO);
      return res.status(200).json({ message: "Déconnexion réussie" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Internal server error" });
    }
  }

  async me(req, res) {
    return res.status(200).json({ user: req.user });
  }

  async patients(req, res) {
    if (req.auth.role !== "medecin") {
      return res.status(403).json({ message: "Accès réservé aux médecins" });
    }
    const result = await user.getPatients();
    return res.status(result.status).json(
      result.success
        ? { patients: result.result }
        : { message: result.message },
    );
  }

  async updateProfile(req, res) {
    const result = await user.updateProfile(req.auth.id, req.auth.role, req.body);
    return res.status(result.status).json({
      message: result.message,
      ...(result.result ? { user: result.result } : {}),
    });
  }

  async updatePassword(req, res) {
    const result = await user.updatePassword(
      req.auth.id,
      req.auth.role,
      req.body.currentPassword,
      req.body.newPassword,
    );
    return res.status(result.status).json({ message: result.message });
  }

  async updatePreferences(req, res) {
    const result = await user.updatePreferences(req.auth.id, req.auth.role, req.body);
    return res.status(result.status).json({
      message: result.message,
      ...(result.result ? { user: result.result } : {}),
    });
  }

  async allUsers(req, res) {
    if (req.auth.role !== "medecin") return res.status(403).json({ message: "Accès réservé aux médecins" });
    const result = await user.getAllUsers();
    return res.status(result.status).json(result.success ? { users: result.result } : { message: result.message });
  }

  async createUser(req, res) {
    if (req.auth.role !== "medecin") return res.status(403).json({ message: "Accès réservé aux médecins" });
    const result = await user.createManagedUser(req.body);
    await logActivity(req, "USER_CREATED", { targetEmail: req.body.email, targetRole: req.body.role });
    return res.status(result.status).json(result.success ? { user: result.result, message: result.message } : { message: result.message });
  }

  async updateUser(req, res) {
    if (req.auth.role !== "medecin") return res.status(403).json({ message: "Accès réservé aux médecins" });
    const result = await user.updateManagedUser(req.params.id, req.body.role, req.body);
    await logActivity(req, "USER_UPDATED", { targetId: req.params.id, targetRole: req.body.role });
    return res.status(result.status).json(result.success ? { user: result.result, message: result.message } : { message: result.message });
  }

  async deleteUser(req, res) {
    if (req.auth.role !== "medecin") return res.status(403).json({ message: "Accès réservé aux médecins" });
    const result = await user.deleteManagedUser(req.params.id, req.query.role);
    await logActivity(req, "USER_DELETED", { targetId: req.params.id, targetRole: req.query.role });
    return res.status(result.status).json({ message: result.message });
  }

  async resetUserPassword(req, res) {
    if (req.auth.role !== "medecin") return res.status(403).json({ message: "Accès réservé aux médecins" });
    const result = await user.resetManagedPassword(req.params.id, req.body.role);
    await logActivity(req, "PASSWORD_RESET", { targetId: req.params.id, targetRole: req.body.role });
    return res.status(result.status).json({ message: result.message });
  }

  async logs(req, res) {
    if (req.auth.role !== "medecin") return res.status(403).json({ message: "Accès réservé aux médecins" });
    const result = await user.getLogs();
    return res.status(result.status).json(result.success ? { logs: result.result } : { message: result.message });
  }

  async bans(req, res) {
    if (req.auth.role !== "medecin") return res.status(403).json({ message: "Accès réservé aux médecins" });
    const result = await user.getBans();
    return res.status(result.status).json(result.success ? { bans: result.result } : { message: result.message });
  }

  async ban(req, res) {
    if (req.auth.role !== "medecin") return res.status(403).json({ message: "Accès réservé aux médecins" });
    const result = await user.ban(req.body, req.auth);
    await logActivity(req, "BAN_CREATED", { type: req.body.type, value: req.body.value });
    return res.status(result.status).json(result.success ? { ban: result.result } : { message: result.message });
  }

  async unban(req, res) {
    if (req.auth.role !== "medecin") return res.status(403).json({ message: "Accès réservé aux médecins" });
    const result = await user.unban(req.params.id);
    await logActivity(req, "BAN_DISABLED", { banId: req.params.id });
    return res.status(result.status).json(result.success ? { ban: result.result } : { message: result.message });
  }

  async deleteBan(req, res) {
    if (req.auth.role !== "medecin") return res.status(403).json({ message: "Accès réservé aux médecins" });
    const result = await user.deleteBan(req.params.id);
    await logActivity(req, "BAN_DELETED", { banId: req.params.id });
    return res.status(result.status).json({ message: result.message });
  }
}

module.exports = userController;

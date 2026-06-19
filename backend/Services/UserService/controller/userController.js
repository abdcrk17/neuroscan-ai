const userModel = require("../model/userModel");
const user = new userModel();

const USER_COOKIE_ONE = process.env.USER_COOKIE_ONE;
const USER_COOKIE_TWO = process.env.USER_COOKIE_TWO;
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
      const result = await user.patientLogin(req.body);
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
      const result = await user.docLogin(req.body);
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
}

module.exports = userController;

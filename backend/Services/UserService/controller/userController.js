const userModel = require("../model/userModel");
const user = new userModel();

const USER_COOKIE_ONE = process.env.USER_COOKIE_ONE;
const USER_COOKIE_TWO = process.env.USER_COOKIE_TWO;
const cookieOptions = {
  sameSite: "Lax",
  secure: false,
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
}

module.exports = userController;

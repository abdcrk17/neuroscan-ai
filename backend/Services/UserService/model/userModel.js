const { user, medec } = require("../../../config/db");
const moment = require("moment");
const bcrypt = require("bcryptjs");
// const { ObjectId } = require("mongodb");
const jwt = require("jsonwebtoken");
const SECRET_CODE = process.env.SECRET_CODE;

class userModel {
  //patients registration
  async patientRegister({ nom, prenom, email, password, age, cin, datenaiss }) {
    try {
      const result = await user.findOne({ email: email });

      if (result) {
        return {
          status: 401,
          success: false,
          message: "Utilisateur déjà existant",
        };
      } else {
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = {
          nom,
          prenom,
          email,
          password,
          age,
          cin,
          datenaiss,
          password: hashedPassword,
          created_at: moment().format("YYYY-MM-DD HH:mm"),
        };

        await user.insertOne(newUser);

        return {
          status: 200,
          success: true,
          message: "Utilisateur créé avec succès",
        };
      }
    } catch (err) {
      console.error(err);
      return { status: 400, success: false, message: err.message };
    }
  }

  //doctors registration
  async docRegister({ nom, prenom, email, password, specialite, nbrOrdre }) {
    try {
      const result = await medec.findOne({ email: email });

      if (result) {
        return {
          status: 401,
          success: false,
          message: "Utilisateur déjà existant",
        };
      } else {
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = {
          nom,
          prenom,
          email,
          password,
          specialite,
          nbrOrdre,
          password: hashedPassword,
          created_at: moment().format("YYYY-MM-DD HH:mm"),
        };

        await medec.insertOne(newUser);

        return {
          status: 200,
          success: true,
          message: "Utilisateur créé avec succès",
        };
      }
    } catch (err) {
      console.error(err);
      return { status: 400, success: false, message: err.message };
    }
  }

  //patients login
  async patientLogin({ email, password }) {
    try {
      const result = await user.findOne({ email: email });

      if (!result) {
        return {
          status: 401,
          success: false,
          message: "Aucun utilisateur trouvé avec cet e-mail",
        };
      } else {
        const validPassword = await bcrypt.compare(password, result.password);

        if (!validPassword) {
          return {
            status: 401,
            success: false,
            message: "Mot de passe incorrect",
          };
        } else {
          const token = jwt.sign({ id: result._id }, SECRET_CODE);
          return {
            status: 200,
            success: true,
            message: `Bonjour ${result.nom} ${result.prenom}`,
            token,
            result,
          };
        }
      }
    } catch (err) {
      console.error(err);
      return { status: 400, success: false, message: err.message };
    }
  }
  //doctors login
  async docLogin({ email, password }) {
    try {
      const result = await medec.findOne({ email: email });

      if (!result) {
        return {
          status: 401,
          success: false,
          message: "Aucun utilisateur trouvé avec cet e-mail",
        };
      } else {
        const validPassword = await bcrypt.compare(password, result.password);

        if (!validPassword) {
          return {
            status: 401,
            success: false,
            message: "Mot de passe incorrect",
          };
        } else {
          const token = jwt.sign({ id: result._id }, SECRET_CODE);
          return {
            status: 200,
            success: true,
            message: `Bonjour ${result.nom} ${result.prenom}`,
            token,
            result,
          };
        }
      }
    } catch (err) {
      console.error(err);
      return { status: 400, success: false, message: err.message };
    }
  }
}

module.exports = userModel;

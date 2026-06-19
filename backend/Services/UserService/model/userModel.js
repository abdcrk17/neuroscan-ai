const { user, medec } = require("../../../Config/db");
const moment = require("moment");
const bcrypt = require("bcryptjs");
const { ObjectId } = require("mongodb");
const jwt = require("jsonwebtoken");
const SECRET_CODE = process.env.SECRET_CODE;

class userModel {
  sanitizeUser(result, role) {
    const { password, ...safeUser } = result;
    return { ...safeUser, role };
  }

  collectionForRole(role) {
    return role === "medecin" ? medec : user;
  }

  async getPatients() {
    try {
      const patients = await user
        .find({}, {
          projection: {
            password: 0,
            notifications: 0,
          },
        })
        .sort({ nom: 1, prenom: 1 })
        .toArray();
      return {
        status: 200,
        success: true,
        result: patients.map((patient) => ({
          ...patient,
          _id: patient._id.toString(),
        })),
      };
    } catch (err) {
      return { status: 400, success: false, message: err.message };
    }
  }

  async updateProfile(id, role, values) {
    try {
      const collection = this.collectionForRole(role);
      const allowed = role === "medecin"
        ? ["nom", "prenom", "email", "specialite", "nbrOrdre"]
        : ["nom", "prenom", "email", "age", "cin", "datenaiss"];
      const updates = {};

      for (const field of allowed) {
        if (values[field] !== undefined) {
          const value = typeof values[field] === "string"
            ? values[field].trim()
            : values[field];
          if (value !== "") updates[field] = value;
        }
      }

      if (!updates.nom || !updates.prenom || !updates.email) {
        return { status: 400, success: false, message: "Nom, prénom et email sont requis" };
      }

      const duplicate = await collection.findOne({
        email: updates.email,
        _id: { $ne: new ObjectId(id) },
      });
      if (duplicate) {
        return { status: 409, success: false, message: "Cet email est déjà utilisé" };
      }

      updates.updated_at = moment().format("YYYY-MM-DD HH:mm");
      const result = await collection.findOneAndUpdate(
        { _id: new ObjectId(id) },
        { $set: updates },
        { returnDocument: "after", projection: { password: 0 } },
      );
      if (!result) {
        return { status: 404, success: false, message: "Utilisateur introuvable" };
      }
      return {
        status: 200,
        success: true,
        message: "Profil mis à jour",
        result: { ...result, role },
      };
    } catch (err) {
      return { status: 400, success: false, message: err.message };
    }
  }

  async updatePassword(id, role, currentPassword, newPassword) {
    try {
      if (!currentPassword || !newPassword || newPassword.length < 8) {
        return {
          status: 400,
          success: false,
          message: "Le nouveau mot de passe doit contenir au moins 8 caractères",
        };
      }
      const collection = this.collectionForRole(role);
      const account = await collection.findOne({ _id: new ObjectId(id) });
      if (!account || !(await bcrypt.compare(currentPassword, account.password))) {
        return { status: 401, success: false, message: "Mot de passe actuel incorrect" };
      }
      const password = await bcrypt.hash(newPassword, 10);
      await collection.updateOne(
        { _id: account._id },
        { $set: { password, updated_at: moment().format("YYYY-MM-DD HH:mm") } },
      );
      return { status: 200, success: true, message: "Mot de passe mis à jour" };
    } catch (err) {
      return { status: 400, success: false, message: err.message };
    }
  }

  async updatePreferences(id, role, preferences) {
    try {
      const collection = this.collectionForRole(role);
      const notifications = {
        analysisResults: Boolean(preferences.analysisResults),
        systemUpdates: Boolean(preferences.systemUpdates),
      };
      const result = await collection.findOneAndUpdate(
        { _id: new ObjectId(id) },
        { $set: { notifications, updated_at: moment().format("YYYY-MM-DD HH:mm") } },
        { returnDocument: "after", projection: { password: 0 } },
      );
      return result
        ? {
            status: 200,
            success: true,
            message: "Préférences enregistrées",
            result: { ...result, role },
          }
        : { status: 404, success: false, message: "Utilisateur introuvable" };
    } catch (err) {
      return { status: 400, success: false, message: err.message };
    }
  }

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
          const token = jwt.sign(
            { id: result._id.toString(), role: "patient" },
            SECRET_CODE,
            { expiresIn: "1d" },
          );
          return {
            status: 200,
            success: true,
            message: `Bonjour ${result.nom} ${result.prenom}`,
            token,
            result: this.sanitizeUser(result, "patient"),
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
          const token = jwt.sign(
            { id: result._id.toString(), role: "medecin" },
            SECRET_CODE,
            { expiresIn: "1d" },
          );
          return {
            status: 200,
            success: true,
            message: `Bonjour ${result.nom} ${result.prenom}`,
            token,
            result: this.sanitizeUser(result, "medecin"),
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

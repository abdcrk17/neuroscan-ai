const express = require("express");
const router = express.Router();

const userController = require("../controller/userController");
const user = new userController();
const auth = require("../../../middleware/auth");

router.post("/patient-register", user.patientRegister);
router.post("/doc-register", user.docRegister);
router.post("/patient-login", user.patientLogin);
router.post("/doc-login", user.docLogin);
router.post("/logout", auth, user.logout);
router.get("/me", auth, user.me);
router.get("/patients", auth, user.patients);
router.get("/all", auth, user.allUsers);
router.post("/managed", auth, user.createUser);
router.patch("/managed/:id", auth, user.updateUser);
router.delete("/managed/:id", auth, user.deleteUser);
router.patch("/managed/:id/reset-password", auth, user.resetUserPassword);
router.get("/logs", auth, user.logs);
router.get("/bans", auth, user.bans);
router.post("/bans", auth, user.ban);
router.patch("/bans/:id/unban", auth, user.unban);
router.delete("/bans/:id", auth, user.deleteBan);
router.patch("/profile", auth, user.updateProfile);
router.patch("/password", auth, user.updatePassword);
router.patch("/preferences", auth, user.updatePreferences);

module.exports = router;

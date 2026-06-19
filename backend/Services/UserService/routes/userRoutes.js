const express = require("express");
const router = express.Router();

const userController = require("../controller/userController");
const user = new userController();
const auth = require("../../../middleware/auth");

router.post("/patient-register", user.patientRegister);
router.post("/doc-register", user.docRegister);
router.post("/patient-login", user.patientLogin);
router.post("/doc-login", user.docLogin);
router.post("/logout", user.logout);
router.get("/me", auth, user.me);
router.get("/patients", auth, user.patients);
router.patch("/profile", auth, user.updateProfile);
router.patch("/password", auth, user.updatePassword);
router.patch("/preferences", auth, user.updatePreferences);

module.exports = router;

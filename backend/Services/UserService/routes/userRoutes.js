const express = require("express");
const router = express.Router();

const userController = require("../controller/userController");
const user = new userController();

// auth routes
router.post("/patient-register", user.patientRegister);
router.post("/doc-register", user.docRegister);
router.post("/patient-login", user.patientLogin);
router.post("/doc-login", user.docLogin);
router.post("/logout", user.logout);

module.exports = router;

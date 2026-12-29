const express = require('express');
const router = express.Router();
const authController = require('./auth.controller');
const validate = require('../../middlewares/validate');
const { isLogin, verifyResetToken } = require('../../middlewares/authenticate');
const { loginLimiter, forgotPasswordLimiter, verifyOtpLimiter } = require('../../middlewares/rate-limiter');
const avatarUpload = require('../../middlewares/upload/avatar.upload');
const {
    loginSchema,
    forgotPasswordSchema,
    verifyOtpSchema,
    resetPasswordSchema,
    changePasswordSchema,
    updateProfileSchema
} = require('./auth.validation');

router.post('/login', loginLimiter, validate(loginSchema), authController.login);
router.post('/forgot-password', forgotPasswordLimiter, validate(forgotPasswordSchema), authController.forgotPassword);
router.post('/verify-otp', verifyOtpLimiter, validate(verifyOtpSchema), authController.verifyOtp);
router.post('/reset-password', verifyResetToken, validate(resetPasswordSchema), authController.resetPassword);
router.post('/logout', isLogin, authController.logout);
router.post('/change-password', isLogin, validate(changePasswordSchema), authController.changePassword);
router.put('/update-profile', isLogin, validate(updateProfileSchema, { abortEarly: false }), authController.updateProfile);
router.put('/upload-avatar', isLogin, avatarUpload, authController.uploadAvatar);

module.exports = router;

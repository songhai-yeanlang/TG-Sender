const path = require('path');
const fs = require('fs');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const env = require('../../config/env.config');
const authModel = require('./auth.model');
const { sendOtpEmail } = require('../../utils/mail.util');
const AppError = require('../../utils/appError.util');

// ─── Login (Username or Email) ───────────────────────────────
const loginUser = async (body) => {
    const rawIdentifier = (body.identifier || body.username || body.email || '').trim();
    const { password } = body;

    let admin = await authModel.getAdminByUsernameOrEmail(rawIdentifier);
    if (!admin && rawIdentifier.includes('@')) {
        admin = await authModel.getAdminByEmail(rawIdentifier.toLowerCase());
    }

    if (!admin) {
        throw new AppError('Invalid email or password', 401);
    }

    const isMatch = await bcrypt.compare(password, admin.password_hash);
    if (!isMatch) {
        throw new AppError('Invalid email or password', 401);
    }

    await authModel.updateLastLogin(admin.id);

    const token = jwt.sign(
        { id: admin.id, username: admin.username, email: admin.email },
        env.jwtSecret,
        { expiresIn: '1d' }
    );

    return {
        token,
        admin: {
            id: admin.id,
            username: admin.username,
            email: admin.email,
            avatar: admin.avatar || null
        }
    };
};

// ─── Forgot Password (Send OTP via Nodemailer) ───────────────
const forgotPassword = async (body) => {
    const identifier = (body.email || body.username || '').trim();
    let admin = await authModel.getAdminByUsernameOrEmail(identifier);
    if (!admin && identifier.includes('@')) {
        admin = await authModel.getAdminByEmail(identifier.toLowerCase());
    }

    if (!admin) {
        return { message: 'If this account is registered, you will receive an OTP code shortly' };
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    await authModel.saveResetToken(admin.id, otp, expiresAt);
    await sendOtpEmail(admin.email, otp);

    return { message: 'If this account is registered, you will receive an OTP code shortly' };
};

// ─── Verify OTP ───────────────────────────────────────────────
const verifyOtp = async (body) => {
    const email = body.email.trim();
    const { otp } = body;

    let admin = await authModel.getAdminByEmail(email.toLowerCase());
    if (!admin) {
        admin = await authModel.getAdminByEmail(email);
    }

    if (!admin || admin.reset_token !== otp) {
        throw new AppError('Invalid OTP code', 400);
    }

    if (admin.token_expires_at && new Date() > new Date(admin.token_expires_at)) {
        throw new AppError('OTP code has expired. Please request a new one', 400);
    }

    const resetToken = jwt.sign(
        { id: admin.id, action: 'reset_password' },
        env.jwtSecret,
        { expiresIn: '15m' }
    );

    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
    await authModel.saveResetToken(admin.id, resetToken, expiresAt);

    return { message: 'OTP verified successfully', resetToken };
};

// ─── Reset Password ───────────────────────────────────────────
const resetPassword = async (body) => {
    const token = body.token || body.resetToken;
    if (!token) {
        throw new AppError('Reset token is required in Authorization header (Bearer <token>)', 401);
    }

    const { newPassword } = body;

    let decoded;
    try {
        decoded = jwt.verify(token, env.jwtSecret);
        if (decoded.action !== 'reset_password') throw new Error();
    } catch {
        throw new AppError('Invalid or expired reset token', 401);
    }

    const admin = await authModel.getAdminById(decoded.id);
    if (!admin || admin.reset_token !== token) {
        throw new AppError('Invalid or expired reset token', 400);
    }

    if (admin.token_expires_at && new Date() > new Date(admin.token_expires_at)) {
        throw new AppError('Reset token has expired. Please request a new OTP code', 400);
    }

    const salt = await bcrypt.genSalt(10);
    const newPasswordHash = await bcrypt.hash(newPassword, salt);

    await authModel.updatePasswordById(admin.id, newPasswordHash);

    const sessionToken = jwt.sign(
        { id: admin.id, username: admin.username, email: admin.email },
        env.jwtSecret,
        { expiresIn: '1d' }
    );

    return {
        message: 'Password has been reset successfully',
        token: sessionToken,
        admin: {
            id: admin.id,
            username: admin.username,
            email: admin.email,
            avatar: admin.avatar || null
        }
    };
};

// ─── Change Password (Logged in) ─────────────────────────────
const changePassword = async (adminId, body) => {
    const { oldPassword, newPassword } = body;

    if (oldPassword === newPassword) {
        throw new AppError('New password must be different from current password', 400);
    }

    const admin = await authModel.getAdminById(adminId);
    if (!admin) {
        throw new AppError('Admin account not found', 404);
    }

    const isMatch = await bcrypt.compare(oldPassword, admin.password_hash);
    if (!isMatch) {
        throw new AppError('Incorrect old password', 400);
    }

    const salt = await bcrypt.genSalt(10);
    const newPasswordHash = await bcrypt.hash(newPassword, salt);
    await authModel.updatePasswordById(adminId, newPasswordHash);

    return { message: 'Password has been changed successfully' };
};

// ─── Update Profile (username only) ───────────────────────────
const updateProfile = async (adminId, body) => {
    const admin = await authModel.getAdminById(adminId);
    if (!admin) {
        throw new AppError('Admin account not found', 404);
    }

    if (body.username && body.username !== admin.username) {
        const existing = await authModel.getAdminByUsername(body.username);
        if (existing && existing.id !== adminId) {
            throw new AppError('Username is already taken', 409);
        }
    }

    await authModel.updateProfileById(adminId, { username: body.username });
    const updated = await authModel.getAdminById(adminId);

    return {
        message: 'Profile updated successfully',
        admin: {
            id: updated.id,
            username: updated.username,
            email: updated.email,
            avatar: updated.avatar || null
        }
    };
};

// ─── Upload / Update Avatar ───────────────────────────────────
const updateAvatar = async (adminId, file) => {
    if (!file) {
        throw new AppError('No image file provided', 400);
    }

    const admin = await authModel.getAdminById(adminId);
    if (!admin) {
        throw new AppError('Admin account not found', 404);
    }

    if (admin.avatar && admin.avatar.startsWith('/uploads/avatars/')) {
        const oldFilename = path.basename(admin.avatar);
        const oldFilePath = path.join(__dirname, '../../../uploads/avatars', oldFilename);
        if (fs.existsSync(oldFilePath)) {
            try {
                fs.unlinkSync(oldFilePath);
            } catch {
                // Non-critical if unlink fails
            }
        }
    }

    const avatarUrl = `/uploads/avatars/${file.filename}`;
    await authModel.updateAvatarById(adminId, avatarUrl);
    const updated = await authModel.getAdminById(adminId);

    return {
        message: 'Avatar uploaded successfully',
        avatar: updated.avatar,
        admin: {
            id: updated.id,
            username: updated.username,
            email: updated.email,
            avatar: updated.avatar
        }
    };
};

// ─── Logout ───────────────────────────────────────────────────
const logoutUser = async () => {
    return { message: 'Logged out successfully' };
};

module.exports = {
    loginUser,
    forgotPassword,
    verifyOtp,
    resetPassword,
    changePassword,
    updateProfile,
    updateAvatar,
    logoutUser
};

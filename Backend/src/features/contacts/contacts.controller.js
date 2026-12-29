const contactsService = require('./contacts.service');
const AppError = require('../../utils/appError.util');

const createContact = async (req, res, next) => {
    try {
        const { chatId, name } = req.body;
        const result = await contactsService.addContactService(chatId, name);
        return res.status(201).json({ success: true, message: result.message });
    } catch (error) {
        next(error);
    }
};

const uploadContactsFile = async (req, res, next) => {
    try {
        if (!req.file) {
            throw new AppError('No file uploaded.', 400);
        }

        const result = await contactsService.uploadContactsFileService(req.file.buffer, req.file.originalname);
        return res.status(201).json({ success: true, message: result.message });
    } catch (error) {
        next(error);
    }
};

const getAllContacts = async (req, res, next) => {
    try {
        const data = await contactsService.getAllContactsService();
        return res.status(200).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

const updateStatus = async (req, res, next) => {
    try {
        const chatId = req.params.chatId || req.body.chatId;
        const result = await contactsService.updateContactStatusService(chatId, req.body.status);
        return res.status(200).json({ success: true, message: result.message });
    } catch (error) {
        next(error);
    }
};

const updateContact = async (req, res, next) => {
    try {
        const id = req.params.id || req.body.id;
        const result = await contactsService.updateContactService(id, req.body);
        const response = { success: true, message: result.message };
        if (result.data) response.data = result.data;
        return res.status(200).json(response);
    } catch (error) {
        next(error);
    }
};

const deleteContact = async (req, res, next) => {
    try {
        const id = req.params.id || req.body.id;
        const result = await contactsService.deleteContactService(id);
        return res.status(200).json({ success: true, message: result.message });
    } catch (error) {
        next(error);
    }
};

const deleteMultipleContacts = async (req, res, next) => {
    try {
        const { ids } = req.body;
        const result = await contactsService.deleteMultipleContactsService(ids);
        return res.status(200).json({ success: true, message: result.message });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createContact,
    uploadContactsFile,
    getAllContacts,
    updateStatus,
    updateContact,
    deleteContact,
    deleteMultipleContacts
};

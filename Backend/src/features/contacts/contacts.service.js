const ContactsModel = require('./contacts.model');
const xlsx = require('xlsx');
const logger = require('../../utils/logger.util');
const AppError = require('../../utils/appError.util');

// Helper function to format phone numbers
const formatPhoneNumber = (phone) => {
    if (!phone) return null;
    let cleaned = phone.toString().trim().replace(/[\s\-]/g, '');

    if (cleaned.startsWith('@') || isNaN(Number(cleaned.replace('+', '')))) {
        return cleaned;
    }

    if (cleaned.startsWith('0')) {
        cleaned = '+855' + cleaned.substring(1);
    } else if (cleaned.startsWith('855')) {
        cleaned = '+' + cleaned;
    } else if (!cleaned.startsWith('+')) {
        cleaned = '+' + cleaned;
    }
    return cleaned;
};

const addContactService = async (chatId, name = 'none') => {
    const formattedChatId = formatPhoneNumber(chatId);
    const result = await ContactsModel.addContact(formattedChatId, name || 'none');
    if (result.affectedRows === 0) {
        throw new AppError('Chat ID is already in the system!', 409);
    }
    return { message: 'Chat ID inserted successfully!' };
};

const uploadContactsFileService = async (fileBuffer, originalname) => {
    try {
        const contactsData = [];
        const fileExtension = originalname.split('.').pop().toLowerCase();

        if (fileExtension === 'xlsx' || fileExtension === 'xls') {
            const workbook = xlsx.read(fileBuffer, { type: 'buffer' });
            const sheetName = workbook.SheetNames[0];
            const sheet = workbook.Sheets[sheetName];
            const data = xlsx.utils.sheet_to_json(sheet, { header: 1 });

            for (let i = 0; i < data.length; i++) {
                const row = data[i];
                if (!row || row.length === 0) continue;

                let chatId = row[0];
                if (!chatId) continue;

                chatId = formatPhoneNumber(chatId);
                const name = (row[1] && row[1].toString().trim()) ? row[1].toString().trim() : 'none';
                contactsData.push([chatId, name, 'pending']);
            }
        } else if (fileExtension === 'csv' || fileExtension === 'txt') {
            const content = fileBuffer.toString('utf-8');
            const lines = content.split(/\r?\n/);
            for (let i = 0; i < lines.length; i++) {
                const line = lines[i].trim();
                if (!line) continue;

                const parts = line.split(',');
                let chatId = parts[0];
                if (!chatId) continue;

                chatId = formatPhoneNumber(chatId);
                const name = (parts[1] && parts[1].trim()) ? parts[1].trim() : 'none';
                contactsData.push([chatId, name, 'pending']);
            }
        }

        if (contactsData.length === 0) {
            throw new AppError('No valid contacts found in the file.', 400);
        }

        const result = await ContactsModel.bulkAddContacts(contactsData);
        return { message: `Successfully processed file. Inserted ${result.affectedRows} new contacts.` };
    } catch (error) {
        if (error instanceof AppError) throw error;
        logger.error(`[Contact] Error processing file: ${error.message}`);
        throw new AppError('Failed to process the uploaded file.', 500);
    }
};

const getAllContactsService = async () => {
    return ContactsModel.getAllContacts();
};

const updateContactStatusService = async (chatId, status) => {
    await ContactsModel.updateStatus(chatId, status);
    return { message: 'Status updated successfully!' };
};

const updateContactService = async (id, updateData) => {
    try {
        const contact = await ContactsModel.getContactById(id);
        if (!contact) {
            throw new AppError('Contact not found.', 404);
        }

        const fieldsToUpdate = {};
        const chatIdVal = updateData.chatId !== undefined ? updateData.chatId : updateData.chat_id;
        if (chatIdVal !== undefined) {
            fieldsToUpdate.chat_id = formatPhoneNumber(chatIdVal);
        }
        if (updateData.name !== undefined) {
            fieldsToUpdate.name = (updateData.name && updateData.name.trim()) ? updateData.name.trim() : 'none';
        }
        if (updateData.status !== undefined) {
            fieldsToUpdate.status = updateData.status;
        }
        const errorMsgVal = updateData.errorMessage !== undefined ? updateData.errorMessage : updateData.error_message;
        if (errorMsgVal !== undefined) {
            fieldsToUpdate.error_message = errorMsgVal;
        }

        await ContactsModel.updateContactById(id, fieldsToUpdate);
        const updatedContact = await ContactsModel.getContactById(id);
        return { message: 'Contact updated successfully!', data: updatedContact };
    } catch (error) {
        if (error instanceof AppError) throw error;
        if (error.code === 'ER_DUP_ENTRY') {
            throw new AppError('Chat ID already exists for another contact!', 409);
        }
        logger.error(`[Contact] Error updating contact: ${error.message}`);
        throw new AppError('Failed to update contact.', 500);
    }
};

const deleteContactService = async (id) => {
    try {
        const contact = await ContactsModel.getContactById(id);
        if (!contact) {
            throw new AppError('Contact not found.', 404);
        }

        await ContactsModel.deleteContactById(id);
        return { message: 'Contact deleted successfully!' };
    } catch (error) {
        if (error instanceof AppError) throw error;
        logger.error(`[Contact] Error deleting contact: ${error.message}`);
        throw new AppError('Failed to delete contact.', 500);
    }
};

const deleteMultipleContactsService = async (ids) => {
    try {
        if (!ids || ids.length === 0) {
            throw new AppError('No IDs provided.', 400);
        }

        const result = await ContactsModel.deleteContactsByIds(ids);
        return { message: `Successfully deleted ${result.affectedRows} contacts!` };
    } catch (error) {
        if (error instanceof AppError) throw error;
        logger.error(`[Contact] Error deleting multiple contacts: ${error.message}`);
        throw new AppError('Failed to delete contacts.', 500);
    }
};

module.exports = {
    addContactService,
    uploadContactsFileService,
    getAllContactsService,
    updateContactStatusService,
    updateContactService,
    deleteContactService,
    deleteMultipleContactsService
};

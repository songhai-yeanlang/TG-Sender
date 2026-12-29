const express = require('express');
const router = express.Router();
const contactsController = require('./contacts.controller');
const validate = require('../../middlewares/validate');
const { isLogin } = require('../../middlewares/authenticate');
const contactFileUpload = require('../../middlewares/upload/contactFile.upload');
const {
    createContactSchema,
    updateContactSchema,
    updateContactByIdSchema,
    deleteContactSchema,
    deleteMultipleContactsSchema
} = require('./contacts.validation');

router.get('/getAll', isLogin, contactsController.getAllContacts);
router.post('/add', isLogin, validate(createContactSchema), contactsController.createContact);
router.put('/updateStatus/:chatId', isLogin, validate(updateContactSchema), contactsController.updateStatus);
router.post('/upload', isLogin, contactFileUpload.single('file'), contactsController.uploadContactsFile);
router.put('/update/:id', isLogin, validate(updateContactByIdSchema), contactsController.updateContact);
router.delete('/delete/:id', isLogin, validate(deleteContactSchema), contactsController.deleteContact);
router.post('/delete-multiple', isLogin, validate(deleteMultipleContactsSchema), contactsController.deleteMultipleContacts);

module.exports = router;

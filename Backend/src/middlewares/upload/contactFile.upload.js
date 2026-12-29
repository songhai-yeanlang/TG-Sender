const multer = require('multer');
const AppError = require('../../utils/appError.util');

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
    const allowedMimeTypes = [
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
        'application/vnd.ms-excel', // .xls
        'text/csv', // .csv
        'text/plain' // .txt
    ];

    const allowedExtensions = /\.(xlsx|xls|csv|txt)$/i;

    if (allowedExtensions.test(file.originalname) && (allowedMimeTypes.includes(file.mimetype) || file.mimetype === 'application/octet-stream')) {
        cb(null, true);
    } else {
        cb(new AppError('Invalid file type. Only .xlsx, .xls, .csv, and .txt files are allowed.', 400), false);
    }
};

const contactFileUpload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB limit
    }
});

module.exports = contactFileUpload;

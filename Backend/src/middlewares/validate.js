const validate = (schema, options = {}) => (req, res, next) => {
    const dataToValidate = { ...req.params, ...req.query, ...(req.body || {}) };
    const { error, value } = schema.validate(dataToValidate, options);
    if (error) {
        const message = options.abortEarly === false
            ? error.details.map((d) => d.message).join(', ')
            : error.details[0].message;
        return res.status(400).json({ success: false, message });
    }
    req.body = value;
    next();
};

module.exports = validate;

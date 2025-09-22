const validateRequest = (schema) => {
    return (req, res, next) => {
        const { error } = schema.validate(req.body, { 
            abortEarly: false,
            stripUnknown: true
        });

        if (error) {
            const errors = {};
            error.details.forEach(detail => {
                errors[detail.path[0]] = detail.message;
            });
            
            req.validationErrors = errors;
            return next();
        }

        next();
    };
};

const validateQuery = (schema) => {
    return (req, res, next) => {
        const { error } = schema.validate(req.query, { 
            abortEarly: false,
            stripUnknown: true
        });

        if (error) {
            const errors = {};
            error.details.forEach(detail => {
                errors[detail.path[0]] = detail.message;
            });
            
            req.queryValidationErrors = errors;
            return next();
        }

        next();
    };
};

module.exports = {
    validateRequest,
    validateQuery
};
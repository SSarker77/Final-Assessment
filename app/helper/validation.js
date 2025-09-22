const Joi = require('joi');

// Category validation schemas
const categoryValidation = {
    // Validation for creating/updating category
    create: Joi.object({
        name: Joi.string()
            .min(2)
            .max(100)
            .trim()
            .required()
            .messages({
                'string.empty': 'Category name is required',
                'string.min': 'Category name must be at least 2 characters long',
                'string.max': 'Category name cannot exceed 100 characters',
                'any.required': 'Category name is required'
            })
    }),

    update: Joi.object({
        name: Joi.string()
            .min(2)
            .max(100)
            .trim()
            .required()
            .messages({
                'string.empty': 'Category name is required',
                'string.min': 'Category name must be at least 2 characters long',
                'string.max': 'Category name cannot exceed 100 characters',
                'any.required': 'Category name is required'
            })
    })
};

// Product validation schemas
const productValidation = {
    // Validation for creating product
    create: Joi.object({
        name: Joi.string()
            .min(2)
            .max(200)
            .trim()
            .required()
            .messages({
                'string.empty': 'Product name is required',
                'string.min': 'Product name must be at least 2 characters long',
                'string.max': 'Product name cannot exceed 200 characters',
                'any.required': 'Product name is required'
            }),
        category: Joi.string()
            .pattern(/^[0-9a-fA-F]{24}$/)
            .required()
            .messages({
                'string.empty': 'Category is required',
                'string.pattern.base': 'Invalid category selected',
                'any.required': 'Category is required'
            }),
        description: Joi.string()
            .min(10)
            .max(2000)
            .trim()
            .required()
            .messages({
                'string.empty': 'Product description is required',
                'string.min': 'Description must be at least 10 characters long',
                'string.max': 'Description cannot exceed 2000 characters',
                'any.required': 'Product description is required'
            })
    }),

    // Validation for updating product
    update: Joi.object({
        name: Joi.string()
            .min(2)
            .max(200)
            .trim()
            .required()
            .messages({
                'string.empty': 'Product name is required',
                'string.min': 'Product name must be at least 2 characters long',
                'string.max': 'Product name cannot exceed 200 characters',
                'any.required': 'Product name is required'
            }),
        category: Joi.string()
            .pattern(/^[0-9a-fA-F]{24}$/)
            .required()
            .messages({
                'string.empty': 'Category is required',
                'string.pattern.base': 'Invalid category selected',
                'any.required': 'Category is required'
            }),
        description: Joi.string()
            .min(10)
            .max(2000)
            .trim()
            .required()
            .messages({
                'string.empty': 'Product description is required',
                'string.min': 'Description must be at least 10 characters long',
                'string.max': 'Description cannot exceed 2000 characters',
                'any.required': 'Product description is required'
            })
    })
};

// Search validation schema
const searchValidation = {
    query: Joi.object({
        keyword: Joi.string()
            .min(1)
            .max(100)
            .trim()
            .allow('')
            .optional(),
        category: Joi.string()
            .pattern(/^[0-9a-fA-F]{24}$/)
            .allow('')
            .optional()
            .messages({
                'string.pattern.base': 'Invalid category filter'
            })
    })
};

module.exports = {
    categoryValidation,
    productValidation,
    searchValidation
};
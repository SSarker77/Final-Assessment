const mongoose = require('mongoose');
const slugify = require('slugify');

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 200
    },
    slug: {
        type: String,
        unique: true,
        lowercase: true
    },
    category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
        required: true
    },
    description: {
        type: String,
        required: true,
        trim: true,
        maxlength: 2000
    },
    image: {
        filename: String,
        path: String,
        size: Number,
        mimetype: String
    },
    isDeleted: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

// Pre-save middleware to generate slug
productSchema.pre('save', function(next) {
    if (this.isModified('name')) {
        this.slug = slugify(this.name, {
            lower: true,
            strict: true,
            remove: /[*+~.()'"!:@]/g
        });
    }
    next();
});

// Query middleware to exclude soft deleted products by default
productSchema.pre(/^find/, function(next) {
    this.find({ isDeleted: { $ne: true } });
    next();
});

// Populate category by default
productSchema.pre(/^find/, function(next) {
    this.populate({
        path: 'category',
        select: 'name slug'
    });
    next();
});

// Static method to find including deleted
productSchema.statics.findWithDeleted = function(conditions = {}) {
    return this.find(conditions).populate('category');
};

// Instance method for soft delete
productSchema.methods.softDelete = function() {
    this.isDeleted = true;
    return this.save();
};

// Virtual for image URL
productSchema.virtual('imageUrl').get(function() {
    return this.image && this.image.filename ? `/uploads/${this.image.filename}` : '/images/no-image.png';
});

// Ensure virtual fields are serialized
productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Product', productSchema);
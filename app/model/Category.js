const mongoose = require('mongoose');
const slugify = require('slugify');

const categorySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
    },
    slug: {
        type: String,
        unique: true,
        lowercase: true
    },
    isDeleted: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

// Pre-save middleware to generate slug
categorySchema.pre('save', function(next) {
    if (this.isModified('name')) {
        this.slug = slugify(this.name, {
            lower: true,
            strict: true,
            remove: /[*+~.()'"!:@]/g
        });
    }
    next();
});

// Query middleware to exclude soft deleted categories by default
categorySchema.pre(/^find/, function(next) {
    this.find({ isDeleted: { $ne: true } });
    next();
});

// Static method to find including deleted
categorySchema.statics.findWithDeleted = function(conditions = {}) {
    return this.find(conditions);
};

// Instance method for soft delete
categorySchema.methods.softDelete = function() {
    this.isDeleted = true;
    return this.save();
};

module.exports = mongoose.model('Category', categorySchema);
import mongoose from 'mongoose';

const resourceSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true
    },
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    
    // Resource Type
    resourceType: {
        type: String,
        enum: ['document', 'video', 'code', 'link', 'book', 'tutorial', 'other'],
        required: true
    },
    
    // Resource Links
    resourceLinks: [{
        url: {
            type: String,
            required: true
        },
        title: {
            type: String,
            trim: true
        }
    }],
    
    // Images
    images: [{
        type: String // Array of image URLs
    }],
    
    // Category/Tags
    category: {
        type: String,
        enum: ['algorithms', 'data_structures', 'web_development', 'mobile_development', 
               'machine_learning', 'competitive_programming', 'database', 'other'],
        required: true
    },
    tags: [{
        type: String,
        trim: true
    }],
    
    // Engagement Metrics
    likes: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        likedAt: {
            type: Date,
            default: Date.now
        }
    }],
    dislikes: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        dislikedAt: {
            type: Date,
            default: Date.now
        }
    }],
    
    // Statistics
    likesCount: {
        type: Number,
        default: 0
    },
    dislikesCount: {
        type: Number,
        default: 0
    },
    commentsCount: {
        type: Number,
        default: 0
    },
    viewsCount: {
        type: Number,
        default: 0
    },
    downloadsCount: {
        type: Number,
        default: 0
    },
    
    // Edit History
    isEdited: {
        type: Boolean,
        default: false
    },
    lastEditedAt: {
        type: Date,
        default: null
    },
    
    // Status - Author can delete their own resource
    isActive: {
        type: Boolean,
        default: true
    },
    isDeleted: {
        type: Boolean,
        default: false
    },
    deletedAt: {
        type: Date,
        default: null
    }
}, {
    timestamps: true
});

// Indexes
resourceSchema.index({ author: 1 });
resourceSchema.index({ category: 1 });
resourceSchema.index({ tags: 1 });
resourceSchema.index({ createdAt: -1 });
resourceSchema.index({ likesCount: -1 });
resourceSchema.index({ isDeleted: 1 });

const Resource = mongoose.model('Resource', resourceSchema);

export default Resource;

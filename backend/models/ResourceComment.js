import mongoose from 'mongoose';

const resourceCommentSchema = new mongoose.Schema({
    resource: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Resource',
        required: true
    },
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    content: {
        type: String,
        required: true,
        trim: true
    },
    
    // For nested comments (replies)
    parentComment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'ResourceComment',
        default: null
    },
    
    // Engagement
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
    repliesCount: {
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
    
    // Status
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// Indexes
resourceCommentSchema.index({ resource: 1, createdAt: -1 });
resourceCommentSchema.index({ author: 1 });
resourceCommentSchema.index({ parentComment: 1 });

const ResourceComment = mongoose.model('ResourceComment', resourceCommentSchema);

export default ResourceComment;

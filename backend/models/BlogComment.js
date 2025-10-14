import mongoose from 'mongoose';

const blogCommentSchema = new mongoose.Schema({
    blog: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Blog',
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
        ref: 'BlogComment',
        default: null
    },
    
    // Array of reply comment IDs
    replies: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'BlogComment'
    }],
    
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
blogCommentSchema.index({ blog: 1, createdAt: -1 });
blogCommentSchema.index({ author: 1 });
blogCommentSchema.index({ parentComment: 1 });

const BlogComment = mongoose.model('BlogComment', blogCommentSchema);

export default BlogComment;

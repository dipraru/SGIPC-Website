import mongoose from 'mongoose';

const noticeSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    content: {
        type: String,
        required: true
    },
    
    // Posted By
    postedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    
    // Priority
    priority: {
        type: String,
        enum: ['low', 'medium', 'high', 'urgent'],
        default: 'medium'
    },
    
    // Attachments
    attachments: [{
        url: {
            type: String
        },
        fileName: {
            type: String
        },
        fileType: {
            type: String
        }
    }],
    
    // Target Audience
    targetAudience: {
        type: String,
        enum: ['all_members', 'specific_roles', 'specific_users'],
        default: 'all_members'
    },
    targetRoles: [{
        type: String
    }],
    targetUsers: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    
    // Visibility
    isActive: {
        type: Boolean,
        default: true
    },
    isPinned: {
        type: Boolean,
        default: false
    },
    
    // Schedule
    publishAt: {
        type: Date,
        default: Date.now
    },
    expiresAt: {
        type: Date,
        default: null
    },
    
    // Statistics
    viewsCount: {
        type: Number,
        default: 0
    },
    viewedBy: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        viewedAt: {
            type: Date,
            default: Date.now
        }
    }]
}, {
    timestamps: true
});

// Indexes
noticeSchema.index({ postedBy: 1 });
noticeSchema.index({ publishAt: -1 });
noticeSchema.index({ priority: 1, isPinned: -1 });
noticeSchema.index({ isActive: 1 });

const Notice = mongoose.model('Notice', noticeSchema);

export default Notice;

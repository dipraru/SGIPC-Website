import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
    recipient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    
    // Notification Type
    type: {
        type: String,
        enum: [
            'notice',
            'approval_request',
            'team_request',
            'team_accepted',
            'team_rejected',
            'contest_registration',
            'contest_reminder',
            'blog_comment',
            'blog_like',
            'resource_comment',
            'resource_like',
            'comment_reply',
            'registration_approved',
            'registration_rejected',
            'role_changed',
            'ban',
            'unban',
            'other'
        ],
        required: true
    },
    
    // Notification Content
    title: {
        type: String,
        required: true,
        trim: true
    },
    message: {
        type: String,
        required: true
    },
    
    // Related Entity (polymorphic reference)
    relatedEntity: {
        entityType: {
            type: String,
            enum: ['Notice', 'Team', 'Contest', 'Blog', 'Resource', 'BlogComment', 'ResourceComment', 'User', null],
            default: null
        },
        entityId: {
            type: mongoose.Schema.Types.ObjectId,
            default: null
        }
    },
    
    // Action URL
    actionUrl: {
        type: String,
        default: null
    },
    
    // Status
    isRead: {
        type: Boolean,
        default: false
    },
    readAt: {
        type: Date,
        default: null
    },
    
    // Priority
    priority: {
        type: String,
        enum: ['low', 'medium', 'high'],
        default: 'medium'
    }
}, {
    timestamps: true
});

// Indexes
notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ type: 1 });
notificationSchema.index({ 'relatedEntity.entityType': 1, 'relatedEntity.entityId': 1 });

const Notification = mongoose.model('Notification', notificationSchema);

export default Notification;

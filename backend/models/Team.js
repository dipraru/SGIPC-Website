import mongoose from 'mongoose';

const teamSchema = new mongoose.Schema({
    teamName: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    
    // Team Leader (creator)
    leader: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    
    // Team Members (max 3)
    members: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        joinedAt: {
            type: Date,
            default: Date.now
        },
        status: {
            type: String,
            enum: ['active', 'left'],
            default: 'active'
        }
    }],
    
    // Team Invitations/Requests
    pendingRequests: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        requestedAt: {
            type: Date,
            default: Date.now
        },
        status: {
            type: String,
            enum: ['pending', 'accepted', 'rejected'],
            default: 'pending'
        }
    }],
    
    // Team Size
    currentSize: {
        type: Number,
        default: 1,
        min: 1,
        max: 3
    },
    
    // Team Statistics
    totalContestsParticipated: {
        type: Number,
        default: 0
    },
    totalProblemsSolved: {
        type: Number,
        default: 0
    },
    
    // Team Status
    isActive: {
        type: Boolean,
        default: true
    },
    isDead: {
        type: Boolean,
        default: false
    },
    deadAt: {
        type: Date,
        default: null
    },
    
    // Team Description
    description: {
        type: String,
        default: ''
    },
    teamLogo: {
        type: String, // URL to team logo
        default: null
    }
}, {
    timestamps: true
});

// Indexes
teamSchema.index({ leader: 1 });
teamSchema.index({ 'members.user': 1 });
teamSchema.index({ teamName: 1 });
teamSchema.index({ isActive: 1, isDead: 1 });

const Team = mongoose.model('Team', teamSchema);

export default Team;

import mongoose from 'mongoose';

const contestSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true
    },
    
    // Contest Creator
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    
    // Contest Timing
    startTime: {
        type: Date,
        required: true
    },
    endTime: {
        type: Date,
        required: true
    },
    duration: {
        type: Number, // Duration in minutes
        required: true
    },
    
    // Contest Status
    status: {
        type: String,
        enum: ['upcoming', 'running', 'ended'],
        default: 'upcoming'
    },
    
    // Contest Type
    contestType: {
        type: String,
        enum: ['individual', 'team'],
        default: 'individual'
    },
    
    // Registration
    registrationRequired: {
        type: Boolean,
        default: true
    },
    registrationDeadline: {
        type: Date,
        default: null
    },
    maxParticipants: {
        type: Number,
        default: null // null means unlimited
    },
    
    // Participants
    participants: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        team: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Team',
            default: null
        },
        registeredAt: {
            type: Date,
            default: Date.now
        }
    }],
    
    // Problems in this contest
    problems: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Problem'
    }],
    
    // Rules and Notes
    rules: {
        type: String,
        default: ''
    },
    notes: {
        type: String,
        default: ''
    },
    
    // Statistics
    totalParticipants: {
        type: Number,
        default: 0
    },
    totalSubmissions: {
        type: Number,
        default: 0
    },
    
    // Visibility
    isPublic: {
        type: Boolean,
        default: true
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// Indexes
contestSchema.index({ status: 1, startTime: -1 });
contestSchema.index({ createdBy: 1 });
contestSchema.index({ startTime: 1 });
contestSchema.index({ endTime: 1 });

const Contest = mongoose.model('Contest', contestSchema);

export default Contest;

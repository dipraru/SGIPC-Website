import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
    // Basic Information
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    },
    studentId: {
        type: String,
        required: true,
        unique: true
    },
    batch: {
        type: String,
        required: true
    },
    department: {
        type: String,
        required: true
    },
    phone: {
        type: String,
        trim: true
    },
    profilePicture: {
        type: String, // URL to profile picture
        default: null
    },
    bio: {
        type: String,
        maxlength: 500,
        default: null
    },
    
    // Competitive Programming Profiles
    codingProfiles: {
        codeforces: {
            type: String,
            default: null
        },
        atcoder: {
            type: String,
            default: null
        },
        leetcode: {
            type: String,
            default: null
        },
        codechef: {
            type: String,
            default: null
        },
        hackerrank: {
            type: String,
            default: null
        },
        github: {
            type: String,
            default: null
        },
        linkedin: {
            type: String,
            default: null
        }
    },
    
    // Registration Status
    registrationStatus: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
    },
    registrationDate: {
        type: Date,
        default: Date.now
    },
    approvedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    approvedDate: {
        type: Date,
        default: null
    },
    
    // Role Management
    role: {
        type: String,
        enum: [
            'admin',
            'president',
            'general_secretary',
            'treasurer',
            'organizing_secretary',
            'assistant_general_secretary',
            'assistant_organizing_secretary',
            'batch_representative',
            'contest_manager',
            'assistant_contest_manager',
            'workshop_manager',
            'assistant_workshop_manager',
            'executive_member',
            'member'
        ],
        default: 'member'
    },
    
    // Admin Access
    isAdmin: {
        type: Boolean,
        default: false
    },
    mustChangePassword: {
        type: Boolean,
        default: false
    },
    
    // Ban Management
    isBanned: {
        type: Boolean,
        default: false
    },
    banReason: {
        type: String,
        default: null
    },
    bannedUntil: {
        type: Date,
        default: null
    },
    bannedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    
    // Team Reference
    currentTeam: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Team',
        default: null
    },
    
    // Activity Tracking
    isActive: {
        type: Boolean,
        default: true
    },
    lastLogin: {
        type: Date,
        default: null
    },
    
    // Statistics
    totalContestsParticipated: {
        type: Number,
        default: 0
    },
    totalProblemsAttempted: {
        type: Number,
        default: 0
    },
    totalProblemsSolved: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

// Indexes for better query performance
// Note: email and studentId already have indexes from unique: true
userSchema.index({ registrationStatus: 1 });
userSchema.index({ role: 1 });

const User = mongoose.model('User', userSchema);

export default User;

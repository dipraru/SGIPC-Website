import mongoose from 'mongoose';

const leaderboardSchema = new mongoose.Schema({
    contest: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Contest',
        required: true,
        unique: true
    },
    
    // Standings
    standings: [{
        rank: {
            type: Number,
            required: true
        },
        participant: {
            user: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User'
            },
            team: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Team',
                default: null
            }
        },
        
        // Score Details
        totalScore: {
            type: Number,
            default: 0
        },
        problemsSolved: {
            type: Number,
            default: 0
        },
        totalPenalty: {
            type: Number,
            default: 0 // Time penalty in minutes
        },
        
        // Problem-wise breakdown
        problemScores: [{
            problem: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Problem'
            },
            score: {
                type: Number,
                default: 0
            },
            attempts: {
                type: Number,
                default: 0
            },
            solvedAt: {
                type: Date,
                default: null
            },
            timeTaken: {
                type: Number, // Minutes from contest start
                default: 0
            },
            penalty: {
                type: Number, // Wrong submission penalty
                default: 0
            },
            verdict: {
                type: String,
                enum: ['unsolved', 'solved', 'attempted'],
                default: 'unsolved'
            }
        }]
    }],
    
    // Last Updated
    lastUpdatedAt: {
        type: Date,
        default: Date.now
    },
    
    // Freeze Status (for ICPC-style contests)
    isFrozen: {
        type: Boolean,
        default: false
    },
    freezeTime: {
        type: Date,
        default: null
    }
}, {
    timestamps: true
});

// Indexes
leaderboardSchema.index({ contest: 1 });
leaderboardSchema.index({ 'standings.rank': 1 });

const Leaderboard = mongoose.model('Leaderboard', leaderboardSchema);

export default Leaderboard;

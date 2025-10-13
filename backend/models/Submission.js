import mongoose from 'mongoose';

const submissionSchema = new mongoose.Schema({
    // Submission Identity
    problem: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Problem',
        required: true
    },
    contest: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Contest',
        required: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    team: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Team',
        default: null
    },
    
    // Code Details
    code: {
        type: String,
        required: true
    },
    language: {
        type: String,
        required: true
    },
    
    // External Judge Submission Info
    externalSubmissionId: {
        type: String,
        default: null
    },
    externalJudge: {
        type: String,
        required: true
    },
    
    // Verdict
    verdict: {
        type: String,
        enum: [
            'pending',
            'accepted',
            'wrong_answer',
            'time_limit_exceeded',
            'memory_limit_exceeded',
            'runtime_error',
            'compilation_error',
            'presentation_error',
            'system_error',
            'judging'
        ],
        default: 'pending'
    },
    
    // Execution Details (parsed from external judge)
    executionTime: {
        type: String, // e.g., "234ms"
        default: null
    },
    memoryUsed: {
        type: String, // e.g., "2048KB"
        default: null
    },
    testsPassed: {
        type: Number,
        default: 0
    },
    totalTests: {
        type: Number,
        default: 0
    },
    
    // Points
    pointsAwarded: {
        type: Number,
        default: 0
    },
    
    // Submission Time (contest time)
    submittedAt: {
        type: Date,
        default: Date.now
    },
    contestTimeInMinutes: {
        type: Number, // Time from contest start in minutes
        default: 0
    },
    
    // Status
    isJudged: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

// Indexes
submissionSchema.index({ contest: 1, user: 1 });
submissionSchema.index({ problem: 1, user: 1 });
submissionSchema.index({ contest: 1, problem: 1, verdict: 1 });
submissionSchema.index({ user: 1, verdict: 1 });
submissionSchema.index({ submittedAt: -1 });

const Submission = mongoose.model('Submission', submissionSchema);

export default Submission;

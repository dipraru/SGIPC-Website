import mongoose from 'mongoose';

const problemSchema = new mongoose.Schema({
    // Problem Identity
    title: {
        type: String,
        required: true,
        trim: true
    },
    problemCode: {
        type: String,
        required: true,
        unique: true,
        uppercase: true
    },
    
    // External Judge Information (like VJudge)
    externalJudge: {
        type: String,
        enum: ['codeforces', 'atcoder', 'uva', 'spoj', 'codechef', 'lightoj', 'hackerrank', 'other'],
        required: true
    },
    externalProblemId: {
        type: String,
        required: true
    },
    externalProblemUrl: {
        type: String,
        required: true
    },
    
    // Problem Details (fetched from external judge)
    description: {
        type: String,
        default: ''
    },
    timeLimit: {
        type: String,
        default: ''
    },
    memoryLimit: {
        type: String,
        default: ''
    },
    difficulty: {
        type: String,
        enum: ['easy', 'medium', 'hard', 'very_hard', 'unrated'],
        default: 'unrated'
    },
    
    // Contest Association
    contest: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Contest',
        required: true
    },
    problemIndex: {
        type: String, // A, B, C, D, etc.
        required: true
    },
    points: {
        type: Number,
        default: 100
    },
    
    // Tags
    tags: [{
        type: String,
        trim: true
    }],
    
    // Statistics
    totalSubmissions: {
        type: Number,
        default: 0
    },
    totalAccepted: {
        type: Number,
        default: 0
    },
    acceptanceRate: {
        type: Number,
        default: 0
    },
    
    // Problem Setters
    addedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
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
problemSchema.index({ contest: 1, problemIndex: 1 });
problemSchema.index({ externalJudge: 1, externalProblemId: 1 });
problemSchema.index({ problemCode: 1 });
problemSchema.index({ tags: 1 });

const Problem = mongoose.model('Problem', problemSchema);

export default Problem;

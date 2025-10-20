import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB } from './config/db.js';
import blogRoutes from './routes/blogs.js';
import resourceRoutes from './routes/resources.js';
import authRoutes from './routes/auth.js';
import adminRoutes from './routes/admin.js';
import noticeRoutes from './routes/notices.js';
import notificationRoutes from './routes/notifications.js';
import userRoutes from './routes/users.js';
import contestRoutes from './routes/contests.js';

// ES6 module __dirname alternative
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// CORS configuration
const corsOptions = {
  origin: ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:5173'],
  credentials: true,
  optionsSuccessStatus: 200
};

// Middleware
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API Routes
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'Server is running' });
});

// Auth routes
app.use('/api/auth', authRoutes);

// User routes (protected)
app.use('/api/users', userRoutes);

// Admin routes (protected)
app.use('/api/admin', adminRoutes);

// Notice routes
app.use('/api/notices', noticeRoutes);

// Notification routes
app.use('/api/notifications', notificationRoutes);

// Blog routes
app.use('/api/blogs', blogRoutes);

// Resource routes
app.use('/api/resources', resourceRoutes);

// Contest aggregation routes
app.use('/api/contests', contestRoutes);

// API route placeholder for other routes
app.use('/api', (req, res) => {
    res.status(404).json({ message: 'API endpoint not found' });
});

// Serve static files from React app in production
if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(__dirname, '../frontend/dist')));
    
    app.get('*', (req, res) => {
        res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
    });
}

// Connect to MongoDB and start server
const startServer = async () => {
    try {
        await connectDB();
        app.listen(PORT, () => {
            console.log(`\n🚀 Server started successfully!`);
            console.log(`📡 API Server: http://localhost:${PORT}`);
            console.log(`🗄️  Database: Connected to MongoDB`);
            console.log(`\n💡 Frontend Dev Server: Run 'npm run frontend' in a separate terminal`);
            console.log(`   Frontend URL: http://localhost:3000\n`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
};

startServer();
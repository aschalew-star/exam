const express = require('express');
const { PrismaClient } = require('@prisma/client');
const multer = require('multer');
const { Server } = require('socket.io');
const { createServer } = require('http');
const { verifyToken } = require('./middleware/authMiddleware');
const { register, login } = require('./controllers/authController');
const { uploadAssignment } = require('./controllers/assignmentController');
const { getAnalysis, getSources } = require('./controllers/analysisController');
const { getFlaggedAssignments } = require('./controllers/instructorController');
const { errorHandler } = require('./utils/errorHandler');
const { broadcastEdit } = require('./services/collaborationService');
const swaggerUi = require('swagger-ui-express');
const config = require('./config/env');
const { encryptData } = require('./utils/encryption');
const logger = require('./utils/logger');

const prisma = new PrismaClient();
const app = express();
const server = createServer(app);
const io = new Server(server);
app.use(express.json());

// Multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});
const upload = multer({ storage });

// Routes
app.post('/auth/register', register);
app.post('/auth/login', login);
app.post('/upload', verifyToken, upload.single('file'), uploadAssignment);
app.get('/analysis/:id', verifyToken, getAnalysis);
app.get('/sources', verifyToken, getSources);
app.get('/instructor/flagged', verifyToken, getFlaggedAssignments);
app.use('/docs', swaggerUi.serve, swaggerUi.setup({}));

// WebSocket
io.on('connection', (socket) => {
  socket.on('edit', (data) => broadcastEdit(data, socket));
});

// Error Handling
app.use(errorHandler);

server.listen(3000, () => logger.info('Server running on port 3000'));
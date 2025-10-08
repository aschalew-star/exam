const { PrismaClient } = require('@prisma/client');
const { addToQueue } = require('../services/queueService');
const { adaptLearning } = require('../services/learningService');
const { logIntegrity } = require('../services/integrityService');
const axios = require('axios');
const config = require('../config/env');
const { ChaCha20Poly1305 } = require('@stablelib/chacha20poly1305');

const prisma = new PrismaClient();
const cipher = new ChaCha20Poly1305(config.encryptionKey);

exports.uploadAssignment = async (req, res) => {
  const file = req.file;
  const encryptedText = cipher.encrypt(file.buffer).toString('hex');
  const studentId = req.user.id;
  const assignment = await prisma.assignment.create({ data: { student_id: studentId, filename: file.filename, original_text: encryptedText } });
  addToQueue('analysis', { filePath: encryptedText, assignmentId: assignment.id });
  await prisma.collaboration.create({ data: { assignment_id: assignment.id, student_id: studentId } });
  await adaptLearning(studentId, assignment.id);
  await logIntegrity(assignment.id, encryptedText);
  await axios.post(config.n8nWebhookUrl, { filePath: encryptedText, studentId, assignmentId });
  res.json({ jobId: assignment.id });
};
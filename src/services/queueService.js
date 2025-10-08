const { Queue, Worker } = require('bullmq');
const { PrismaClient } = require('@prisma/client');
const { checkPlagiarism } = require('./plagiarismService');
const { logAnalytics } = require('./analyticsService');

const prisma = new PrismaClient();
const queue = new Queue('analysis', { connection: { host: 'localhost', port: 6379 } });

exports.addToQueue = (jobName, data) => {
  queue.add(jobName, data, { attempts: 3, backoff: 5000 });
};

new Worker('analysis', async (job) => {
  const { filePath, assignmentId } = job.data;
  const startTime = Date.now();
  const plagiarism = await checkPlagiarism(Buffer.from(filePath, 'hex').toString());
  await prisma.analysisResult.create({
    data: { assignment_id: assignmentId, plagiarism_score: plagiarism.score, flagged_sections: JSON.stringify(plagiarism.flagged_sections) },
  });
  logAnalytics(assignmentId, (Date.now() - startTime) / 1000, 1);
}, { connection: { host: 'localhost', port: 6379 } });
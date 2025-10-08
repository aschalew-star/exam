const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

exports.getFlaggedAssignments = async (req, res) => {
  if (req.user.role !== 'instructor') return res.status(403).send('Forbidden');
  const flagged = await prisma.analysisResult.findMany({ where: { plagiarism_score: { gt: 0.7 } } });
  res.json(flagged);
};
const { PrismaClient } = require('@prisma/client');
const { querySources } = require('../services/ragService');

const prisma = new PrismaClient();

exports.getAnalysis = async (req, res) => {
  const analysis = await prisma.analysisResult.findUnique({ where: { assignment_id: parseInt(req.params.id) } });
  res.json(analysis);
};

exports.getSources = async (req, res) => {
  const { query } = req.query;
  const vectorStore = new PrismaVectorStore(prisma, 'academicSource', 'embedding'); // Placeholder
  const docs = await querySources(query, vectorStore);
  res.json(docs);
};
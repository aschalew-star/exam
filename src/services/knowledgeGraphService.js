const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

exports.buildKnowledgeGraph = async (docs, assignmentId) => {
  for (const doc of docs) {
    await prisma.knowledgeNode.create({ data: { assignment_id: assignmentId, node_type: 'entity', content: doc.title } });
  }
  return { nodes: docs.map(d => ({ id: d.title, type: 'entity' })), edges: [] };
};
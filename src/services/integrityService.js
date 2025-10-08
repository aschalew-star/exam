const crypto = require('crypto');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

exports.logIntegrity = async (assignmentId, text) => {
  const previous = await prisma.integrityLedger.findFirst({ where: { assignment_id: assignmentId }, orderBy: { timestamp: 'desc' } });
  const hash = crypto.createHash('sha256').update(text).digest('hex');
  await prisma.integrityLedger.create({ data: { assignment_id: assignmentId, hash, previous_hash: previous?.hash } });
};
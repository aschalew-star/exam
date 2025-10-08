const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

exports.logAnalytics = (assignmentId, duration, apiCalls) => {
  prisma.analytics.create({ data: { assignment_id: assignmentId, processing_time: duration, api_calls: apiCalls } });
};
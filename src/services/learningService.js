const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

exports.adaptLearning = async (studentId, assignmentId) => {
  const feedback = await prisma.feedback.findMany({ where: { student_id: studentId } });
  const avgRating = feedback.reduce((sum, f) => sum + f.rating, 0) / feedback.length || 0;
  await prisma.learningProfile.upsert({
    where: { student_id: studentId },
    create: { student_id: studentId, preferences: JSON.stringify({ difficulty: avgRating > 3 ? 'advanced' : 'basic' }) },
    update: { preferences: JSON.stringify({ difficulty: avgRating > 3 ? 'advanced' : 'basic' }), last_updated: new Date() },
  });
  await prisma.tutoringSession.create({ data: { student_id: studentId, assignment_id: assignmentId, content: 'Adaptive tips...' } });
};
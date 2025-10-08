const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

exports.broadcastEdit = (data, socket) => {
  socket.broadcast.emit('editUpdate', data);
  prisma.collaboration.update({ where: { id: data.collabId }, data: { content: data.content, last_edit: new Date() } });
};
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config/env');

const prisma = new PrismaClient();

exports.register = async (req, res) => {
  const { email, password, full_name, student_id } = req.body;
  const hashed = await bcrypt.hash(password, 10);
  await prisma.student.create({ data: { email, password_hash: hashed, full_name, student_id } });
  res.status(201).send('Registered');
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  const student = await prisma.student.findUnique({ where: { email } });
  if (student && await bcrypt.compare(password, student.password_hash)) {
    const token = jwt.sign({ id: student.id, role: 'student' }, config.jwtSecret, { expiresIn: '1h' });
    res.json({ token });
  } else {
    res.status(401).send('Invalid credentials');
  }
};
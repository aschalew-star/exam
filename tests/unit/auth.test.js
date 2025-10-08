const { register, login } = require('../../src/controllers/authController');
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn(() => ({
    student: {
      create: jest.fn(),
      findUnique: jest.fn(),
    },
  })),
}));

describe('Auth Controller', () => {
  let prisma;

  beforeEach(() => {
    prisma = new PrismaClient();
    prisma.student.create.mockResolvedValue({ id: 1, email: 'test@example.com' });
    prisma.student.findUnique.mockResolvedValue({ id: 1, email: 'test@example.com', password_hash: bcrypt.hashSync('password', 10) });
  });

  it('registers a user', async () => {
    const req = { body: { email: 'test@example.com', password: 'password', full_name: 'Test User', student_id: '123' } };
    const res = { status: jest.fn().mockReturnThis(), send: jest.fn() };
    await register(req, res);
    expect(res.status).toHaveBeenCalledWith(201);
  });

  it('logs in a user', async () => {
    const req = { body: { email: 'test@example.com', password: 'password' } };
    const res = { json: jest.fn(), status: jest.fn().mockReturnThis() };
    await login(req, res);
    expect(res.json).toHaveBeenCalled();
  });
});
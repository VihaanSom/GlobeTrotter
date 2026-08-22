import { User, Role } from '@/types/models';

export const mockCurrentUser: User = {
  id: 'user-001',
  email: 'john.doe@example.com',
  firstName: 'John',
  lastName: 'Doe',
  avatarUrl: null,
  role: Role.USER,
  createdAt: '2023-01-15T00:00:00.000Z',
  updatedAt: '2026-08-01T00:00:00.000Z',
};

export const mockAdminUser: User = {
  id: 'admin-default-001',
  email: 'admin@globetrotter.com',
  firstName: 'Admin',
  lastName: 'User',
  avatarUrl: null,
  role: Role.ADMIN,
  createdAt: '2023-01-01T00:00:00.000Z',
  updatedAt: '2026-08-01T00:00:00.000Z',
};

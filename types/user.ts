export interface User {
  id: string;
  email: string;
  role: 'USER' | 'DOCTOR' | 'ADMIN';
  isVerified: boolean;
} 
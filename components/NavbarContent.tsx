import { getCurrentUser } from '../lib/auth';
import NavbarClient from './NavbarClient';

export default async function NavbarContent() {
  const user = await getCurrentUser();
  return <NavbarClient initialUser={user} />;
} 
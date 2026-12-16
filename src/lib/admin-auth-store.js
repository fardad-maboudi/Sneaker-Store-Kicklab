import { createContext } from 'react';

export const AdminAuthContext = createContext(null);

export const ADMIN_DEMO_CREDENTIALS = {
  email: 'admin@kicklab.ir',
  password: 'kicklab-admin',
  name: 'سهراب فرهادی',
  role: 'مدیر کل فروشگاه',
};

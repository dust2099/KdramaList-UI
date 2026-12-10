import { useState, type PropsWithChildren } from 'react';
import { userApi, type User } from '../users';
import { AuthContext } from './authContext';

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null);

  const logout = async () => {
    await userApi.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types';
import { api } from '../api'; // ✅ Added

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, fullName: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setIsLoading(false);
  }, []);

  // ✅ Updated login with backend API
  const login = async (email: string, password: string) => {
    const data = await api('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });

    if (data.error) {
      throw new Error(data.error);
    }

    const userObj: User = {
      id: data.user.id,
      email: data.user.email,
      fullName: data.user.name,
      role: data.user.role
    };

    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(userObj));

    setUser(userObj);
  };

  // ✅ Updated signup with backend API
  const signup = async (email: string, password: string, fullName: string) => {
    const data = await api('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name: fullName, email, password })
    });

    if (data.error) {
      throw new Error(data.error);
    }

    const userObj: User = {
      id: data.user.id,
      email: data.user.email,
      fullName: data.user.name,
      role: data.user.role
    };

    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(userObj));

    setUser(userObj);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

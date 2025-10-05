
'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import type { User } from '@/types';
import { useRouter, usePathname } from 'next/navigation';
import { doc, onSnapshot, getDoc } from 'firebase/firestore';
import { useUser, useFirestore, useAuth as useFirebaseAuth } from '@/firebase';

interface AuthContextType {
  user: User | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({ user: null, loading: true });

const protectedRoutes = ['/wallet', '/dashboard', '/profile', '/settings', '/cart'];
const adminRoutes = ['/admin'];
const chatRoute = '/chat/';
const publicOnlyRoutes = ['/login', '/signup'];

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const { user: firebaseUser, isUserLoading: loading } = useUser();
  const firestore = useFirestore();
  const [user, setUser] = useState<User | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;

    if (firebaseUser) {
      const userDocRef = doc(firestore, 'users', firebaseUser.uid);
      
      const unsubscribeDoc = onSnapshot(userDocRef, (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          const appUser: User = {
            ...data,
            id: firebaseUser.uid,
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            name: data.name || firebaseUser.displayName,
            avatar: data.avatar || firebaseUser.photoURL,
            role: data.role || 'user',
            profileComplete: data.profileComplete === true,
          };
          setUser(appUser);
        } else {
          setUser(null);
        }
      }, (error) => {
          console.error("Error with user document snapshot:", error);
          setUser(null);
      });

      return () => unsubscribeDoc();

    } else {
      setUser(null);
    }
  }, [firebaseUser, loading, firestore]);

  // Effect for handling redirects based on auth state
  useEffect(() => {
    if (loading) {
      return; 
    }

    const isProtectedRoute = protectedRoutes.some(p => pathname.startsWith(p));
    const isAdminRoute = adminRoutes.some(p => pathname.startsWith(p));
    const isChatRoute = pathname.startsWith(chatRoute);
    const isPublicOnlyRoute = publicOnlyRoutes.includes(pathname);

    if (user) {
        // User is logged in
        if (isPublicOnlyRoute) {
            // Redirect from login/signup if logged in
            router.push('/');
        } else if (user.profileComplete === false && pathname !== '/profile') {
            // If profile is incomplete, force redirect to profile page
            router.push('/profile');
        } else if (user.role !== 'admin' && isAdminRoute) {
            // If a non-admin tries to access an admin route, redirect to home
            router.push('/');
        }
    } else {
        // User is not logged in
        if (isProtectedRoute || isAdminRoute || isChatRoute) {
            router.push('/login');
        }
    }
  }, [user, loading, pathname, router]);

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (ctx === undefined) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};

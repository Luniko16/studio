'use client';

import { AuthForm } from '@/components/auth-form';
import { Icons } from '@/components/icons';
import { useRouter } from 'next/navigation';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { app } from '@/lib/firebase';
import { Loader2 } from 'lucide-react';

export default function SignInPage() {
  const router = useRouter();
  const auth = getAuth(app);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        // If user is logged in, but their email is not verified,
        // and they are not on the verification page, redirect them.
        if (!user.emailVerified && window.location.pathname !== '/verify-email') {
           // Clear any pending verification data and redirect to signin
           sessionStorage.removeItem('user-verification-data');
           router.push('/signin');
        } else if (user.emailVerified) {
             router.push('/');
        } else {
            setLoading(false);
        }
      } else {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [auth, router]);

  if (loading) {
     return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="container mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[400px]">
        <div className="flex flex-col space-y-2 text-center">
          <Icons.Logo className="mx-auto h-8 w-8 text-primary" />
          <h1 className="text-2xl font-semibold tracking-tight">
            Welcome to CropSafe
          </h1>
          <p className="text-sm text-muted-foreground">
            Enter your credentials to manage your account
          </p>
        </div>
        <AuthForm />
      </div>
    </div>
  );
}

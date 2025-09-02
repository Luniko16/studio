'use client';

import { AuthForm } from '@/components/auth-form';
import { Icons } from '@/components/icons';
import { useRouter } from 'next/navigation';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { useEffect } from 'react';
import { app } from '@/lib/firebase';
import { Loader2 } from 'lucide-react';

export default function SignInPage() {
  const router = useRouter();
  const auth = getAuth(app);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        router.push('/');
      }
    });

    return () => unsubscribe();
  }, [auth, router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="container mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[400px]">
        <div className="flex flex-col space-y-2 text-center">
          <Icons.Logo className="mx-auto h-8 w-8 text-primary" />
          <h1 className="text-2xl font-semibold tracking-tight">
            Welcome to CropSafe
          </h1>
          <p className="text-sm text-muted-foreground">
            Enter your credentials to sign in or create an account
          </p>
        </div>
        <AuthForm />
      </div>
    </div>
  );
}

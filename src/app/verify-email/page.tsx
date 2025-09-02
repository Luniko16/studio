'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  getAuth,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  updateProfile,
} from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, KeyRound } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Icons } from '@/components/icons';
import { app } from '@/lib/firebase';

function VerifyEmailContent() {
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get('email');
  const auth = getAuth(app);

  useEffect(() => {
    if (!sessionStorage.getItem('user-verification-data')) {
      toast({
        variant: 'destructive',
        title: 'Verification Error',
        description: 'No verification data found. Please start the sign-up process again.',
      });
      router.push('/signin');
    }
  }, [router, toast]);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const storedDataString = sessionStorage.getItem('user-verification-data');
    if (!storedDataString) {
      toast({
        variant: 'destructive',
        title: 'Session Expired',
        description: 'Your session has expired. Please sign up again.',
      });
      router.push('/signin');
      setIsLoading(false);
      return;
    }

    const storedData = JSON.parse(storedDataString);

    if (code !== storedData.verificationCode) {
      toast({
        variant: 'destructive',
        title: 'Invalid Code',
        description: 'The verification code is incorrect. Please try again.',
      });
      setIsLoading(false);
      return;
    }
    
    // Code is correct, now create the user in Firebase
    try {
       const userCredential = await createUserWithEmailAndPassword(auth, storedData.email, storedData.password);
       
       await updateProfile(userCredential.user, {
           displayName: `${storedData.firstName} ${storedData.lastName}`,
       });
       
       // Send the official Firebase verification email for long-term account security
       await sendEmailVerification(userCredential.user);
       
        toast({
            title: 'Account Created & Verified!',
            description: "You have been successfully signed in.",
        });

       // Clean up session storage
       sessionStorage.removeItem('user-verification-data');

       router.push('/');

    } catch (error: any) {
        console.error("Failed to create user:", error);
        toast({
            variant: 'destructive',
            title: 'Registration Failed',
            description: error.message || 'Could not create your account at this time.',
        });
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="container mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[450px]">
        <div className="flex flex-col space-y-2 text-center">
            <Icons.Logo className="mx-auto h-8 w-8 text-primary" />
            <h1 className="text-2xl font-semibold tracking-tight">
                Verify Your Email
            </h1>
            <p className="text-sm text-muted-foreground">
                A verification code was sent to <span className="font-bold">{email}</span>. Please enter it below.
            </p>
        </div>
        <Card>
            <CardContent className="p-6">
                <form onSubmit={handleSubmit}>
                    <div className="grid gap-4">
                        <div className="grid gap-2">
                        <Label htmlFor="verification-code">Verification Code</Label>
                        <Input
                            id="verification-code"
                            placeholder="12345"
                            type="text"
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                            required
                            disabled={isLoading}
                            maxLength={5}
                        />
                        </div>
                        <Button disabled={isLoading} className="w-full">
                            {isLoading ? (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                                <KeyRound className="mr-2 h-4 w-4" />
                            )}
                            Verify & Sign Up
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
    return (
        <Suspense fallback={<div className="flex h-screen items-center justify-center"><Loader2 className="h-12 w-12 animate-spin text-primary" /></div>}>
            <VerifyEmailContent />
        </Suspense>
    )
}

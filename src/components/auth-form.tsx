'use client';

import { useState } from 'react';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  updateProfile,
} from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';
import { app } from '@/lib/firebase';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { ScrollArea } from './ui/scroll-area';
import { countryCodes } from '@/lib/country-codes';

export function AuthForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [countryCode, setCountryCode] = useState('+1');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const { toast } = useToast();
  const auth = getAuth(app);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (isSignUp) {
        if (!firstName || !lastName || !phoneNumber) {
            toast({
                variant: 'destructive',
                title: 'Missing Fields',
                description: 'Please fill out all fields to sign up.',
            });
            setIsLoading(false);
            return;
        }
        if (password !== confirmPassword) {
            toast({
                variant: 'destructive',
                title: 'Passwords do not match',
                description: 'Please ensure your passwords match.',
            });
            setIsLoading(false);
            return;
        }
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, {
            displayName: `${firstName} ${lastName}`,
        });
        // Note: Phone number is collected but not stored in Firebase Auth profile by default.
        // It would require a database like Firestore to store this additional user data.
        await sendEmailVerification(userCredential.user);
        toast({
          title: 'Account Created',
          description: "A verification email has been sent. Please check your inbox to verify your account.",
        });
      } else {
        await signInWithEmailAndPassword(auth, email, password);
        toast({
          title: 'Signed In',
          description: 'Welcome back!',
        });
      }
      // Redirect is handled by the onAuthStateChanged listener in the main page
    } catch (error: any) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Authentication Failed',
        description: error.message || 'An unknown error occurred.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid gap-6">
      <form onSubmit={handleSubmit}>
        <div className="grid gap-4">
            {isSignUp && (
                 <>
                    <div className="grid grid-cols-2 gap-4">
                         <div className="grid gap-2">
                            <Label htmlFor="firstName">First Name</Label>
                            <Input
                            id="firstName"
                            placeholder="John"
                            type="text"
                            disabled={isLoading}
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                            required
                            />
                        </div>
                         <div className="grid gap-2">
                            <Label htmlFor="lastName">Last Name</Label>
                            <Input
                            id="lastName"
                            placeholder="Doe"
                            type="text"
                            disabled={isLoading}
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                            required
                            />
                        </div>
                    </div>
                     <div className="grid gap-2">
                        <Label htmlFor="phoneNumber">Phone Number</Label>
                        <div className="flex gap-2">
                           <Select value={countryCode} onValueChange={setCountryCode}>
                             <SelectTrigger className="w-[100px]">
                                <SelectValue placeholder="Code" />
                             </SelectTrigger>
                             <SelectContent>
                                <ScrollArea className="h-72">
                                {countryCodes.map((country) => (
                                    <SelectItem key={country.code} value={country.dial_code}>
                                        {country.dial_code} ({country.code})
                                    </SelectItem>
                                ))}
                                </ScrollArea>
                             </SelectContent>
                           </Select>
                            <Input
                            id="phoneNumber"
                            placeholder="234 567 890"
                            type="tel"
                            disabled={isLoading}
                            value={phoneNumber}
                            onChange={(e) => setPhoneNumber(e.target.value)}
                            required
                            className="flex-1"
                            />
                        </div>
                    </div>
                 </>
            )}
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              placeholder="name@example.com"
              type="email"
              autoCapitalize="none"
              autoComplete="email"
              autoCorrect="off"
              disabled={isLoading}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              placeholder="••••••••"
              type="password"
              disabled={isLoading}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>
           {isSignUp && (
            <div className="grid gap-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <Input
                id="confirmPassword"
                placeholder="••••••••"
                type="password"
                disabled={isLoading}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={6}
                />
            </div>
           )}
          <Button disabled={isLoading} className="w-full">
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isSignUp ? 'Sign Up' : 'Sign In'}
          </Button>
        </div>
      </form>
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-2 text-muted-foreground">
            {isSignUp ? 'Already have an account?' : 'Or'}
          </span>
        </div>
      </div>
       <Button
        variant="outline"
        type="button"
        disabled={isLoading}
        onClick={() => setIsSignUp(!isSignUp)}
      >
        {isSignUp
          ? 'Sign In with Email'
          : "Create an Account"}
      </Button>
    </div>
  );
}

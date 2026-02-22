'use server';

import { auth, firestore } from '@/firebase/server';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { redirect } from 'next/navigation';

export async function signUpAction(prevState: any, formData: FormData): Promise<{message: string, success?: boolean}> {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { message: 'Email and password are required.' };
  }

  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    await setDoc(doc(firestore, "users", user.uid), {
      id: user.uid,
      email: user.email,
      createdAt: serverTimestamp(),
    });

  } catch (error: any) {
    if (error.code === 'auth/email-already-in-use') {
        return { message: 'This email is already in use.' };
    }
     if (error.code === 'auth/weak-password') {
        return { message: 'Password is too weak. It must be at least 6 characters long.' };
    }
    return { message: 'An unknown error occurred during sign up.' };
  }
  
  return { success: true, message: 'Account created successfully!' };
}


export async function loginAction(prevState: any, formData: FormData): Promise<{message: string, success?: boolean}> {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { message: 'Email and password are required.' };
  }

  try {
    await signInWithEmailAndPassword(auth, email, password);
  } catch (error: any)
  {
    if (error.code === 'auth/invalid-credential') {
        return { message: 'Invalid email or password.' };
    }
    return { message: 'An unknown error occurred during login.' };
  }
  
  return { success: true, message: 'Login successful!' };
}

export async function logoutAction() {
  await signOut(auth);
  redirect('/login');
}

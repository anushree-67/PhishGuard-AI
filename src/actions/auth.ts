'use server';

import { auth, firestore } from '@/firebase/server';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { redirect } from 'next/navigation';

export async function signUpAction(prevState: any, formData: FormData) {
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
    return { message: error.message };
  }
  
  redirect('/dashboard');
}


export async function loginAction(prevState: any, formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { message: 'Email and password are required.' };
  }

  try {
    await signInWithEmailAndPassword(auth, email, password);
  } catch (error: any) {
    return { message: error.message };
  }
  
  redirect('/dashboard');
}

export async function logoutAction() {
  await signOut(auth);
  redirect('/login');
}

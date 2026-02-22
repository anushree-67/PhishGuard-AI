'use client';

import { useDoc, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

interface Role {
  isAdmin: boolean;
}

export function useAdmin() {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();

  const roleRef = useMemoFirebase(() => {
    if (!user || !db) return null;
    return doc(db, 'roles', user.uid);
  }, [db, user]);

  const { data: role, isLoading: isRoleLoading } = useDoc<Role>(roleRef);

  return {
    isAdmin: role?.isAdmin === true,
    isLoading: isUserLoading || isRoleLoading,
  };
}

    
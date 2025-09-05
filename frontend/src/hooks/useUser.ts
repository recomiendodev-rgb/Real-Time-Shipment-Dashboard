import { useState, useCallback } from 'react';

import { TestUser } from '../lib/supabase';

export function useUser() {
  const [currentUser, setCurrentUser] = useState<TestUser>('alice');

  const switchUser = useCallback((user: TestUser) => {
    setCurrentUser(user);
  }, []);

  return {
    currentUser,
    switchUser,
  };
}

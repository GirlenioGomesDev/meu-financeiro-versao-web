'use client';

import { createContext, useContext } from 'react';

interface UserContextValue {
  userId: string;
  userName: string;
  isAdmin: boolean;
}

const UserContext = createContext<UserContextValue>({
  userId: '',
  userName: 'Visitante',
  isAdmin: false
});

export function UserContextProvider({
  value,
  children
}: {
  value: UserContextValue;
  children: React.ReactNode;
}) {
  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUserContext() {
  return useContext(UserContext);
}

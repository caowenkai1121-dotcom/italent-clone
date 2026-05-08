import { createContext, useContext } from 'react';

export const ShortcutContext = createContext<{ openShortcutModal: () => void }>({
  openShortcutModal: () => {},
});

export const useShortcut = () => useContext(ShortcutContext);

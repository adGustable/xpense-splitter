import { createContext, useContext } from 'react';

export const HintsContext = createContext(true);
export const useHints = () => useContext(HintsContext);

import React, { createContext, useContext, useState, ReactNode, useCallback, useEffect } from 'react';
import { setLoaderController } from './loaderController';

interface LoaderContextType {
  loading: boolean;
  showLoader: () => void;
  hideLoader: () => void;
}

const LoaderContext = createContext<LoaderContextType | undefined>(undefined);

export const useLoader = () => {
  const context = useContext(LoaderContext);
  if (!context) {
    throw new Error('useLoader must be used within a LoaderProvider');
  }
  return context;
};

export const LoaderProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [loaderCount, setLoaderCount] = useState(0);

  const showLoader = useCallback(() => {
    setLoaderCount((count) => count + 1);
  }, []);

  const hideLoader = useCallback(() => {
    setLoaderCount((count) => Math.max(0, count - 1));
  }, []);

  useEffect(() => {
    setLoaderController({ showLoader, hideLoader });
  }, [showLoader, hideLoader]);

  return (
    <LoaderContext.Provider value={{ loading: loaderCount > 0, showLoader, hideLoader }}>
      {children}
    </LoaderContext.Provider>
  );
}; 
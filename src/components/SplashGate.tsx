import React from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { BrandLogo } from './BrandLogo.tsx';

export const SplashGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthReady } = useAuth();

  if (!isAuthReady) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center animate-fade-in">
        <div className="relative mb-5">
          <div className="w-24 h-24 rounded-3xl bg-hust-light-red border border-hust-soft-red flex items-center justify-center shadow-lg">
            <BrandLogo size="lg" />
          </div>
          <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-hust-primary animate-ping opacity-40" />
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight text-hust-text-primary">
          HUST <span className="text-hust-primary">Nihongo</span>
        </h1>
        <p className="text-sm font-semibold text-hust-primary mt-1">
          Master Japanese. One Day at a Time.
        </p>
        <p className="text-xs text-hust-text-secondary mt-2">
          Đang khôi phục phiên học và đồng bộ tiến độ...
        </p>
        <div className="w-40 h-1.5 bg-hust-bg-secondary rounded-full overflow-hidden mt-5">
          <div className="h-full w-1/2 bg-hust-primary rounded-full animate-pulse" />
        </div>
        <p className="text-[11px] text-hust-text-secondary mt-8 font-medium">
          Code by: Cuongdev1108
        </p>
      </div>
    );
  }

  return <>{children}</>;
};

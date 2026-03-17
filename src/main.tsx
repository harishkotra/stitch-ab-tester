import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ErrorBoundary, FallbackProps } from 'react-error-boundary';
import App from './App.tsx';
import './index.css';

// 1. Error Fallback Component
function ErrorFallback({ error, resetErrorBoundary }: FallbackProps) {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6 font-sans">
      <div className="max-w-md w-full bg-slate-900 border border-red-500/30 p-8 rounded-3xl shadow-2xl">
        <h1 className="text-2xl font-bold text-red-500 mb-4">Something went wrong</h1>
        <p className="text-slate-400 mb-6">
          The application encountered an unexpected error. Please try refreshing the page.
        </p>
        <div className="bg-black/50 p-4 rounded-xl font-mono text-xs text-red-400 overflow-auto max-h-40">
          {(error as Error).message}
        </div>
        <button 
          onClick={resetErrorBoundary}
          className="mt-8 w-full bg-white text-black font-bold py-3 rounded-xl hover:bg-slate-200 transition-colors"
        >
          Refresh Page
        </button>
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary 
      FallbackComponent={ErrorFallback}
      onReset={() => window.location.reload()}
    >
      <App />
    </ErrorBoundary>
  </StrictMode>,
);

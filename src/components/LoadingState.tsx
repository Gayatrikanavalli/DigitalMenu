import React from 'react';
import { RefreshCw } from 'lucide-react';

interface LoadingStateProps {
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  message?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  loading,
  error,
  onRetry,
  message = 'Loading…',
}) => {
  if (loading && !error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-stone-soft">
        <div className="w-8 h-8 rounded-full border-4 border-stone-200 border-t-[#E8732A] animate-spin mb-3" />
        <span className="text-sm text-stone-600">{message}</span>
      </div>
    );
  }
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-stone-soft text-center px-4">
        <div className="w-10 h-10 rounded-full bg-stone-100 text-stone-500 flex items-center justify-center mb-3">
          <RefreshCw className="w-5 h-5" />
        </div>
        <h3 className="text-lg font-bold text-stone-900 mb-2">Something went wrong</h3>
        <p className="text-sm text-stone-600 mb-4 max-w-md">{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="px-4 py-2 rounded-lg bg-[#E8732A] text-white font-medium text-sm hover:bg-[#d9651f] transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }
  return null;
};

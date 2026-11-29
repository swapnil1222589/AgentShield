import React, { useEffect } from 'react';
import { X, FolderOpen } from 'lucide-react';

export const Modal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: string;
}> = ({ isOpen, onClose, title, children, maxWidth = 'max-w-2xl' }) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'auto';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-in fade-in duration-150">
      <div
        className="fixed inset-0 bg-[#102B59]/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      <div
        className={`relative w-full ${maxWidth} bg-white dark:bg-[#152C52] border border-[#DCE6F5] dark:border-[#2D4C7D] rounded-2xl p-6 sm:p-7 shadow-2xl z-10 my-8`}
      >
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#DCE6F5] dark:border-[#2D4C7D]">
          <h3 className="text-base sm:text-lg font-bold tracking-tight text-[#172B4D] dark:text-white">
            {title}
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-[#EFF5FF] dark:hover:bg-[#1B3560] text-[#64748B] hover:text-[#172B4D] dark:hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="max-h-[75vh] overflow-y-auto pr-1 text-[#64748B] dark:text-[#CBD5E1]">
          {children}
        </div>
      </div>
    </div>
  );
};

export const EmptyState: React.FC<{
  title: string;
  description: string;
  actionText?: string;
  onAction?: () => void;
  icon?: React.ComponentType<{ className?: string }>;
}> = ({ title, description, actionText, onAction, icon: Icon = FolderOpen }) => {
  return (
    <div className="text-center py-12 px-4 rounded-2xl border border-dashed border-[#DCE6F5] dark:border-[#2D4C7D] bg-[#F8FAFF] dark:bg-[#152C52]/50 flex flex-col items-center justify-center space-y-3">
      <div className="w-12 h-12 rounded-2xl bg-[#EFF5FF] dark:bg-[#10264A] border border-[#BFDBFE] dark:border-[#2D4C7D] flex items-center justify-center text-[#2563EB]">
        <Icon className="w-6 h-6" />
      </div>
      <div className="max-w-sm space-y-1">
        <h4 className="text-sm font-bold text-[#172B4D] dark:text-white">{title}</h4>
        <p className="text-xs text-[#64748B]">{description}</p>
      </div>
      {actionText && onAction && (
        <button
          onClick={onAction}
          className="mt-2 px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold shadow-sm transition-all"
        >
          {actionText}
        </button>
      )}
    </div>
  );
};

import React from 'react';
import { useToast, ToastProps } from './use-toast';

const Toast: React.FC<
  ToastProps & { id: string; visible: boolean; onDismiss: (id: string) => void }
> = ({ id, title, description, variant = 'default', visible, onDismiss }) => {
  const variantClasses = {
    default: 'bg-white border-gray-200',
    destructive: 'bg-red-50 text-red-600 border-red-200',
    success: 'bg-green-50 text-green-600 border-green-200',
  };

  return (
    <div
      className={`
        ${variantClasses[variant]} 
        ${visible ? 'animate-enter' : 'animate-leave'} 
        fixed right-4 rounded-lg shadow-lg border p-4 w-full max-w-md transition-all 
        duration-300 transform
      `}
      style={{
        bottom: visible ? '1rem' : '-1rem',
        opacity: visible ? 1 : 0,
        zIndex: 9999,
      }}
    >
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <h3 className="font-semibold text-sm">{title}</h3>
          {description && <p className="text-sm opacity-90 mt-1">{description}</p>}
        </div>
        <button
          onClick={() => onDismiss(id)}
          className="ml-4 text-gray-400 hover:text-gray-500"
        >
          ×
        </button>
      </div>
    </div>
  );
};

export const Toaster: React.FC = () => {
  const { toasts, dismiss } = useToast();

  return (
    <>
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          id={toast.id}
          title={toast.title}
          description={toast.description}
          variant={toast.variant}
          visible={toast.visible}
          onDismiss={dismiss}
        />
      ))}
    </>
  );
};

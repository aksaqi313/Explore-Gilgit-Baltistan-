import React from 'react';

interface LoaderProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const Loader: React.FC<LoaderProps> = ({ size = 'md', className = '' }) => {
  const sizeClass = {
    sm: 'h-4 w-4 border-2',
    md: 'h-8 w-8 border-2',
    lg: 'h-12 w-12 border-3',
  }[size];

  return (
    <div className={`spinner ${sizeClass} ${className}`}>
      <div className={`rounded-full border-solid border-t-indigo-600 border-r-transparent border-b-transparent border-l-transparent animate-spin ${sizeClass}`} />
    </div>
  );
};

export default Loader;
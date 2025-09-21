import React from 'react';

const Loader = ({ size = 'medium', text = 'Loading...' }) => {
  const getSizeClasses = () => {
    switch (size) {
      case 'small':
        return 'w-6 h-6';
      case 'large':
        return 'w-16 h-16';
      default:
        return 'w-10 h-10';
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-8">
      <div className={`${getSizeClasses()} animate-spin`}>
        <div className="h-full w-full rounded-full border-4 border-gray-200 border-t-blue-600"></div>
      </div>
      {text && (
        <p className="mt-4 text-gray-600 dark:text-gray-400 text-sm font-medium">
          {text}
        </p>
      )}
    </div>
  );
};

export default Loader;

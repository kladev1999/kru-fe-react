import { SelectHTMLAttributes } from "react";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  children: React.ReactNode;
  error?: any;
  className?: string;
}

export default function Select({ 
  children, 
  error, 
  className = "", 
  ...props 
}: SelectProps) {
  return (
    <div className={className}>
      <select
        className={`block w-full px-3 py-2 text-base border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 ${
          error
            ? "border-red-300 focus:ring-red-500 focus:border-red-500"
            : "border-gray-300 focus:ring-blue-500 focus:border-blue-500"
        }`}
        {...props}
      >
        {children}
      </select>
      {error && (
        <p className="mt-1 text-sm text-red-600" id={`${props.id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}
// src/components/Common/Input.jsx

export function Input({
  label,
  error,
  className = '',
  type = 'text',
  disabled = false,
  ...props
}) {
  return (
    <div className="w-full">
      {label && <label className="block text-sm font-medium text-gray-300 mb-2">{label}</label>}
      <input
        type={type}
        disabled={disabled}
        className={`w-full px-4 py-2 bg-gray-700 text-white border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-500 transition-colors ${
          disabled ? 'opacity-50 cursor-not-allowed bg-gray-800' : 'hover:border-gray-500'
        } ${
          error ? 'border-red-500 focus:ring-red-500' : ''
        } ${className}`}
        {...props}
      />
      {error && <p className="text-sm text-red-400 mt-1">{error}</p>}
    </div>
  );
}

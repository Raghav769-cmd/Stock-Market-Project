// src/components/Common/Stat.jsx
import React from 'react';

export function Stat({ label, value, change, prefix = '', suffix = '', icon }) {
  const isPositive = change >= 0;
  const changeColor = isPositive ? 'text-green-400' : 'text-red-400';

  return (
    <div className="bg-gray-800 rounded-lg p-6 border border-gray-700 hover:border-gray-600 transition-colors">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-gray-400 uppercase tracking-wide">{label}</p>
          <p className="text-3xl font-bold text-white mt-2">
            {prefix}{value}{suffix}
          </p>
          {change !== undefined && (
            <p className={`text-sm font-medium mt-2 ${changeColor}`}>
              {isPositive ? '↑' : '↓'} {isPositive ? '+' : ''}{change}%
            </p>
          )}
        </div>
        {icon && <div className="text-4xl opacity-20">{icon}</div>}
      </div>
    </div>
  );
}

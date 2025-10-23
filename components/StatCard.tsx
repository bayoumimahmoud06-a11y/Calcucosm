import React from 'react';

interface StatCardProps {
  title: string;
  value: string;
  // FIX: Changed JSX.Element to React.ReactElement to resolve JSX namespace error.
  icon: React.ReactElement;
  color: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, color }) => {
  return (
    <div className="bg-white p-6 rounded-xl shadow-md flex items-center">
      <div className={`p-4 rounded-full ${color}`}>
        {icon}
      </div>
      <div className="ms-4">
        <p className="text-sm text-gray-500 font-medium">{title}</p>
        <p className="text-2xl font-bold text-gray-800">{value}</p>
      </div>
    </div>
  );
};

export default StatCard;

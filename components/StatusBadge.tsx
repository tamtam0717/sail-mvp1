import React from 'react';

interface Props {
  label: string;
  type: 'status' | 'item';
}

const StatusBadge: React.FC<Props> = ({ label, type }) => {
  const colors = type === 'status' 
    ? 'bg-red-900/50 text-red-200 border-red-700' 
    : 'bg-blue-900/50 text-blue-200 border-blue-700';

  return (
    <span className={`px-2 py-1 text-xs rounded border ${colors} mr-2 mb-2 inline-block`}>
      {label}
    </span>
  );
};

export default StatusBadge;
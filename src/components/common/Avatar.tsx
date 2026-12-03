import React, { useState } from 'react';

interface AvatarProps {
  src?: string;
  name: string;
  size?: 'sm' | 'md' | 'lg';
}

export const Avatar: React.FC<AvatarProps> = ({ src, name, size = 'md' }) => {
  const [failed, setFailed] = useState(false);

  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  const sizeClasses =
    size === 'sm'
      ? 'w-8 h-8 text-label-sm'
      : size === 'lg'
      ? 'w-12 h-12 text-title-md'
      : 'w-9 h-9 text-label-lg';

  if (!src || failed) {
    return (
      <span
        aria-label={name}
        className={`${sizeClasses} rounded-full bg-light-surface-container text-light-primary border border-light-outline-variant inline-flex items-center justify-center font-title shrink-0 select-none`}
      >
        {initials || 'IB'}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${sizeClasses} rounded-full object-cover border border-light-outline-variant shrink-0 bg-light-surface-container-low`}
    />
  );
};

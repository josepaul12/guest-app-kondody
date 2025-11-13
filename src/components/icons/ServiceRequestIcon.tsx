import React from 'react';

interface ServiceRequestIconProps {
  className?: string;
  size?: number;
}

const ServiceRequestIcon: React.FC<ServiceRequestIconProps> = ({ 
  className = "", 
  size = 24 
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Speech bubble */}
      <path
        d="M20 2H4C2.9 2 2 2.9 2 4V14C2 15.1 2.9 16 4 16H8L12 20L16 16H20C21.1 16 22 15.1 22 14V4C22 2.9 21.1 2 20 2Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      
      {/* Wrench - positioned diagonally */}
      <path
        d="M7 9L9 7L11 9L9 11L7 9Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <path
        d="M9 7L12 10"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      
      {/* Screwdriver - crossing over the wrench */}
      <path
        d="M13 7L15 9L13 11L11 9L13 7Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <path
        d="M11 9L14 12"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default ServiceRequestIcon;

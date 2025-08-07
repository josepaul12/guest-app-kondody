import React from "react";
import { Link } from "react-router-dom";
import { HomeIcon } from "lucide-react";
import { useAppContext } from '../contexts/AppContext';

const NotFound = () => {
  const { timelineId, reservationId, crmId } = useAppContext();
  const basePath = `/${timelineId}/${reservationId}/${crmId}`;
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] p-6 text-center">
      <h1 className="text-4xl font-bold text-kondody-primary mb-2">404</h1>
      <p className="text-xl mb-6">Page not found</p>
      <p className="text-gray-600 mb-8">
        The page you are looking for doesn't exist or has been moved.
      </p>
      <Link
        to={basePath}
        className="flex items-center bg-kondody-primary text-white px-4 py-2 rounded-lg"
      >
        <HomeIcon className="w-5 h-5 mr-2" />
        Back to Home
      </Link>
    </div>
  );
};

export default NotFound;

import React, { useEffect } from 'react';
import { X, MessageSquare, ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../contexts/AppContext';

const Sidebar: React.FC = () => {
  const { isSidebarOpen, toggleSidebar, guestName, timelineId, reservationId, crmId,roomNumber } = useAppContext();
  const basePath = `/${timelineId}/${reservationId}/${crmId}`;
  
  // Close sidebar when clicking outside
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (isSidebarOpen && !target.closest('.sidebar') && !target.closest('button')) {
        toggleSidebar();
      }
    };

    if (isSidebarOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
      // Prevent scrolling when sidebar is open
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.body.style.overflow = '';
    };
  }, [isSidebarOpen, toggleSidebar]);

  if (!isSidebarOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-40 animate-fade-in"
        onClick={toggleSidebar}
      />

      {/* Sidebar */}
      <div className="sidebar fixed top-0 left-0 h-full w-3/4 max-w-xs bg-kondody-primary text-white z-50 animate-fade-in flex flex-col">
        {/* Close button */}
        <div className="flex justify-between items-center p-4 ">
          <span className="text-lg font-medium"></span>
          <button onClick={toggleSidebar} aria-label="Close sidebar">
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* User info */}
        <div className="p-6 ">
          <div className="flex items-center">
            <div className="h-12 w-12 rounded-full bg-kondody-secondary text-kondody-primary flex items-center justify-center">
              <span className="text-xl font-bold">{roomNumber}</span>
            </div>
            <div className="ml-4">
              <p className="font-semibold">Hi</p>
              <p className="text-sm text-gray-300">{guestName}</p>
            </div>
          </div>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 overflow-y-auto">
          <ul className="py-2">
            <li>
              <Link
                to={`${basePath}/my-requests`}
                className="flex items-center px-6 py-3 hover:bg-gray-800"
                onClick={toggleSidebar}
              >
                <MessageSquare className="h-5 w-5 mr-3" />
                My Requests
              </Link>
            </li>
            {/* <li>
              <Link
                to={`${basePath}/my-orders`}
                className="flex items-center px-6 py-3 hover:bg-gray-800"
                onClick={toggleSidebar}
              >
                <ShoppingCart className="h-5 w-5 mr-3" />
                My Orders
              </Link>
            </li> */}
          </ul>
        </nav>

        {/* Footer */}
        <div className="flex flex-col items-center mb-8">
          <div className="text-xs text-gray-400 mb-1">Powered by</div>
          <img
            src={`${import.meta.env.BASE_URL}assets/images/logowhite.svg`}
            alt="HotelOps"
            className="h-5"
          />
        </div>
      </div>
    </>
  );
};

export default Sidebar;

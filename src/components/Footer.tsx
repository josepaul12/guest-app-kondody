import React from 'react';
import { Home, Coffee, Map, Bell, UserCircle, MessagesSquare, Settings, MessageSquareShare, Bed } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAppContext } from '../contexts/AppContext';

const Footer: React.FC = () => {
  const location = useLocation();
  const { timelineId, reservationId, crmId } = useAppContext();
  const basePath = `/${timelineId}/${reservationId}/${crmId}`;
  const isActive = (path: string) => location.pathname === path;

  return (
    <footer className="footer">
      <Link
        to={`${basePath}/my-requests`}
        className={`footer-button ${
          isActive(`${basePath}/my-requests`)
            ? "text-kondody-secondary"
            : "text-gray-500"
        }`}
      >
        <MessagesSquare className="footer-icon" />
        <span>Requests</span>
      </Link>

      <Link
        to={`${basePath}/all-services`}
        className={`footer-button ${
          isActive(`${basePath}/all-services`)
            ? "text-kondody-secondary"
            : "text-gray-500"
        }`}
      >
        <Settings className="footer-icon" />
        <span>Services</span>
      </Link>

      <Link to={basePath} className="footer-button relative">
        <div
          className={`absolute -top-5 p-3 rounded-full ${
            isActive(basePath) ? "bg-kondody-secondary" : "bg-kondody-primary"
          }`}
        >
          <Home className="h-6 w-6 text-white" />
        </div>
        <span className="mt-5 text-transparent">Home</span>
      </Link>

      <Link
        to={`${basePath}/my-room`}
        className={`footer-button ${
          isActive(`${basePath}/my-room`)
            ? "text-kondody-secondary"
            : "text-gray-500"
        }`}
      >
        <MessageSquareShare className="footer-icon" />
        <span>Feedback</span>
      </Link>

      <Link
        to={`${basePath}/my-hotel`}
        className={`footer-button ${
          isActive(`${basePath}/my-hotel`)
            ? "text-kondody-secondary"
            : "text-gray-500"
        }`}
      >
        <Bed className="footer-icon" />
        <span>My Hotel</span>
      </Link>
    </footer>
  );
};

export default Footer;

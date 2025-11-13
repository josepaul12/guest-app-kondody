import React from 'react';
import { Home, Coffee, Map, Bell, UserCircle, MessagesSquare, Settings, MessageSquareShare, Bed, HandPlatter, Wrench, AlertTriangle, MessageCircle } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAppContext } from '../contexts/AppContext';
import ServiceRequestIcon from './icons/ServiceRequestIcon';

const Footer: React.FC = () => {
  const location = useLocation();
  const { timelineId, reservationId, crmId } = useAppContext();
  const basePath = `/${timelineId}/${reservationId}/${crmId}`;
  const isActive = (path: string) => location.pathname === path;

  return (
    <footer className="footer">
      <Link
        to={basePath}
        className={`footer-button ${
          isActive(basePath)
            ? "text-kondody-secondary"
            : "text-gray-500"
        }`}
      >
        <Home className="footer-icon" />
        <span>Home</span>
      </Link>

      <Link
        to={`${basePath}/my-requests`}
        className={`footer-button ${
          isActive(`${basePath}/my-requests`)
            ? "text-kondody-secondary"
            : "text-gray-500"
        }`}
      >
        <ServiceRequestIcon className="footer-icon" />
        <span>Request a service</span>
      </Link>
      {/* <Link
        to={`${basePath}/order`}
        className={`footer-button ${
          isActive(`${basePath}/order`)
            ? "text-kondody-secondary"
            : "text-gray-500"
        }`}
      >
        <HandPlatter className="footer-icon" />
        <span>Menu</span>
      </Link> */}

      <Link
        to={`${basePath}/all-services`}
        className={`footer-button ${
          isActive(`${basePath}/all-services`)
            ? "text-kondody-secondary"
            : "text-gray-500"
        }`}
      >
        <AlertTriangle className="footer-icon" />
        <span>Raise a complaint</span>
      </Link>

     

      <Link
        to={`${basePath}/feedback-instant`}
        className={`footer-button ${
          isActive(`${basePath}/feedback-instant`)
            ? "text-kondody-secondary"
            : "text-gray-500"
        }`}
      >
        <MessageSquareShare className="footer-icon" />
        <span>In Stay Feedback</span>
      </Link>

      {/* <Link
        to={`${basePath}/my-hotel`}
        className={`footer-button ${
          isActive(`${basePath}/my-hotel`)
            ? "text-kondody-secondary"
            : "text-gray-500"
        }`}
      >
        <Bed className="footer-icon" />
        <span>My Hotel</span>
      </Link> */}
    </footer>
  );
};

export default Footer;

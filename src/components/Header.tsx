import React, { useState, useEffect } from 'react';
import { Menu, Undo2, DoorOpen } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { PLACEHOLDER_IMAGES, getImageWithFallback } from '../utils/paramUtils';
import { useAppContext } from '../contexts/AppContext';

const Header: React.FC = () => {
  const { toggleSidebar, roomNumber, timelineId, reservationId, crmId } = useAppContext();
  const [logoImage, setLogoImage] = useState(PLACEHOLDER_IMAGES.LOGO);
  const location = useLocation();
  const basePath = `/${timelineId}/${reservationId}/${crmId}`;
  const isOnBasePath = location.pathname === basePath;

  useEffect(() => {
    const loadLogoImage = async () => {
      const folder = timelineId
        ? `${import.meta.env.BASE_URL}assets/${timelineId}`
        : `${import.meta.env.BASE_URL}assets/default`;
      try {
        const imagePath = await getImageWithFallback(
          folder,
          'logo',
          PLACEHOLDER_IMAGES.LOGO
        );
        setLogoImage(imagePath);
      } catch (error) {
        console.error('Error loading logo image:', error);
        setLogoImage(PLACEHOLDER_IMAGES.LOGO);
      }
    };
    
    loadLogoImage();
  }, [timelineId]);

  return (
    <header className="header">
      {/* Left: Menu button */}
      <button
        onClick={toggleSidebar}
        className="p-2 -ml-2"
        aria-label="Open menu"
      >
        <Menu className="h-6 w-6" />
      </button>

      {/* Center: Logo */}
      <Link
        to={basePath}
        className="absolute left-1/2 transform -translate-x-1/2"
      >
        <img
          src={logoImage}
          alt="Kondody Hotels & Resorts"
          className="h-8 object-contain"
        />
      </Link>

      {/* Right: Room button or Back button */}
      {isOnBasePath ? (
        <Link
          to={`${basePath}/my-room`}
          className="flex items-center justify-center text-kondody-secondary  h-10 w-10"
          aria-label="My Room"
        >
          <DoorOpen className="h-5 w-5" />
          <span className="text-md font-semibold">{roomNumber}</span>
        </Link>
      ) : (
        <button
          onClick={() => window.history.back()}
          className="flex items-center justify-center bg-kondody-secondary text-kondody-primary rounded-full h-8 w-8"
          aria-label="Go Back"
        >
          <Undo2 className="h-5 w-5" />
        </button>
      )}
    </header>
  );
};

export default Header;

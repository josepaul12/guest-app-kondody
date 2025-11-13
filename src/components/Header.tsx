import React, { useState, useEffect } from 'react';
import { Menu, Undo2, ShoppingCart, Home } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { PLACEHOLDER_IMAGES, getImageWithFallback } from '../utils/paramUtils';
import { useAppContext } from '../contexts/AppContext';

const Header: React.FC = () => {
  const { toggleSidebar, roomNumber, timelineId, reservationId, crmId, cartItemCount } = useAppContext();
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

      {/* Right: Cart icon, Room number, or Back button */}
      {cartItemCount > 0 && (
        <Link
          to={`${basePath}/cart`}
          className="relative flex items-center justify-center text-kondody-secondary h-10 w-10"
          aria-label="Cart"
        >
          <ShoppingCart className="h-6 w-6" />
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
            {cartItemCount}
          </span>
        </Link>
      )}
      
      {cartItemCount === 0 && (
        <>
                                {isOnBasePath ? (
            <div className="flex items-center text-kondody-secondary h-10 absolute right-2">
              <Home className="h-3.5 w-3.5 mr-1" />
              <span className="text-sm font-semibold">{roomNumber}</span>
            </div>
          ) : (
            <button
              onClick={() => window.history.back()}
              className="flex items-center justify-center bg-kondody-secondary text-kondody-primary rounded-full h-8 w-8"
              aria-label="Go Back"
            >
              <Undo2 className="h-5 w-5" />
            </button>
          )}
        </>
      )}
    </header>
  );
};

export default Header;

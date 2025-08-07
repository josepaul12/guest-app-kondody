import React, { useEffect, useState } from 'react';
import { PLACEHOLDER_IMAGES, getImageWithFallback } from '../utils/paramUtils';
import { useAppContext } from '../contexts/AppContext';

interface SplashScreenProps {
  onComplete: () => void;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const [isVisible, setIsVisible] = useState(true);
  const { timelineId } = useAppContext();
  const [logoImage, setLogoImage] = useState(PLACEHOLDER_IMAGES.LOGO);
  const [hotelImage, setHotelImage] = useState(PLACEHOLDER_IMAGES.HOME);
  
  
  useEffect(() => {
    // Load logo image (same logic as Header)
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
    
    // Load hotel image (splashScreenImage with any extension)
    const loadHotelImage = async () => {
      const folder = timelineId
        ? `${import.meta.env.BASE_URL}assets/${timelineId}`
        : `${import.meta.env.BASE_URL}assets/default`;
      try {
        const imagePath = await getImageWithFallback(
          folder,
          'splashScreen',
          PLACEHOLDER_IMAGES.HOME
        );
        setHotelImage(imagePath);
      } catch (error) {
        console.error('Error loading hotel image:', error);
        setHotelImage(PLACEHOLDER_IMAGES.HOME);
      }
    };
    
    loadLogoImage();
    loadHotelImage();
    
    // Show splash screen for exactly 2 seconds
    const timer = setTimeout(() => {
      setIsVisible(false);
      
      // Give time for fade-out animation before triggering onComplete
      setTimeout(() => {
        onComplete();
      }, 500); // 500ms for the fade-out animation
    }, 2000);
    
    return () => clearTimeout(timer);
  }, [onComplete, timelineId]);
  
  return (
    <div 
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-white
        ${isVisible ? 'animate-fade-in' : 'animate-fade-out'}`}
    >
      {/* Logo at the top */}
      <div className="w-32 h-16 mt-16 mb-4 flex items-center justify-center">
        <img 
          src={logoImage} 
          alt="Kondody Hotels & Resorts Logo" 
          className="w-full h-full object-contain"
        />
      </div>
      {/* Hotel image below the logo, full width, aspect ratio as in screenshot */}
      <div className="w-full flex justify-center">
        <img
          src={hotelImage}
          alt="Hotel Splash"
          className="w-full max-w-md h-40 object-cover"
          style={{ aspectRatio: '2.5/1' }}
        />
      </div>
      {/* Text section below hotel image */}
      <div className="mt-6 text-center">
        <div className="text-gray-700 text-base font-medium">Discover the Family Retreat</div>
        <div className="text-gray-500 text-sm mt-1">Start planning your day with family</div>
      </div>
      {/* Bottom section: loading indicator and HotelOps logo */}
      <div className="flex flex-col items-center justify-end flex-1 w-full mt-auto mb-8">
        <img
          src={`${import.meta.env.BASE_URL}assets/images/loadingicon.svg`}
          alt="Loading"
          className="w-12 h-12 mb-2"
        />
        <div className="text-gray-600 text-base mb-6">Opening...</div>
        <div className="flex flex-col items-center">
          <div className="text-xs text-gray-400 mb-1">Powered by</div>
          <img
            src={`${import.meta.env.BASE_URL}assets/images/hotelops.svg`}
            alt="HotelOps"
            className="h-5"
          />
        </div>
      </div>
      <div className="text-white text-xl font-semibold mt-4">
        Kondody Hotels & Resorts
      </div>
    </div>
  );
};

export default SplashScreen;

import React, { useState, useEffect } from 'react';
import { useAppContext } from '../contexts/AppContext';
import { PLACEHOLDER_IMAGES, getImageWithFallback } from '../utils/paramUtils';
import AmenitiesServicesSection from './AmenitiesServicesSection';
import UpcomingActivitiesSection from './UpcomingActivitiesSection';
import FacilitesSection from './FacilitesSection';
import { useNavigate } from 'react-router-dom';

const HomePage: React.FC = () => {
  const { guestName, timelineId, propertyName, crmId } = useAppContext();
  const navigate = useNavigate();
  const [heroImage, setHeroImage] = useState(PLACEHOLDER_IMAGES.HOME);

  useEffect(() => {
    const loadHeroImage = async () => {
      const folder = timelineId
        ? `${import.meta.env.BASE_URL}assets/${timelineId}`
        : `${import.meta.env.BASE_URL}assets/default`;
      try {
        
        const imagePath = await getImageWithFallback(
          folder,
          'home',
          PLACEHOLDER_IMAGES.HOME
        );
    
        setHeroImage(imagePath);
      } catch (error) {
        console.error('Error loading hero image:', error);
        setHeroImage(PLACEHOLDER_IMAGES.HOME);
      }
    };
    
    loadHeroImage();
  }, [timelineId, crmId, navigate]);

  return (
    <div className="flex flex-col">
      {/* Hero Image */}
      <div className="relative w-full h-60 md:h-80">
        <img
          src={heroImage}
          alt="Club Mahindra Hotels & Resorts"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-end">
          <div className="p-4 text-white">
            <h1 className="text-2xl font-bold">{propertyName}</h1>
          </div>
        </div>
      </div>

      {/* Welcome Message */}
      <div className="p-4">
        <h6 className="text-2xl ">Welcome, {guestName}!</h6>
        <p className="text-gray-600 mt-2">
          We're delighted to have you with us. Explore our services and
          amenities to make the most of your stay.
        </p>
      </div>

      {/* Additional Content Placeholder */}
      <div className="p-3 ">
        <UpcomingActivitiesSection />
      </div>
      <div className="p-3 ">
        <FacilitesSection />
      </div>
      <div className="p-3 ">
        <AmenitiesServicesSection />
      </div>
    </div>
  );
};

export default HomePage;

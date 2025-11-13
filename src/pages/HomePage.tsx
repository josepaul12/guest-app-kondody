import React, { useState, useEffect } from 'react';
import { useAppContext } from '../contexts/AppContext';
import { PLACEHOLDER_IMAGES, getImageWithFallback, getContentWithFallback, DEFAULT_HOTEL_CONTENT } from '../utils/paramUtils';
import UpcomingActivitiesSection from './UpcomingActivitiesSection';
import FacilitesSection from './FacilitesSection';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';

const HomePage: React.FC = () => {
  const { guestName, timelineId, propertyName, crmId } = useAppContext();
  const navigate = useNavigate();
  const [heroImage, setHeroImage] = useState(PLACEHOLDER_IMAGES.HOME);
  const [foodImage, setFoodImage] = useState(PLACEHOLDER_IMAGES.FOOD);
  const [hotelImage, setHotelImage] = useState(PLACEHOLDER_IMAGES.ROOM);
  const [hotelContent, setHotelContent] = useState(DEFAULT_HOTEL_CONTENT);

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

    const loadFoodImage = async () => {
      const folder = timelineId
        ? `${import.meta.env.BASE_URL}assets/${timelineId}`
        : `${import.meta.env.BASE_URL}assets/default`;
      try {
        const imagePath = await getImageWithFallback(
          folder,
          'food',
          PLACEHOLDER_IMAGES.FOOD
        );
        setFoodImage(imagePath);
      } catch (error) {
        console.error('Error loading food image:', error);
        setFoodImage(PLACEHOLDER_IMAGES.FOOD);
      }
    };

    const loadHotelImage = async () => {
      try {
        const imagePath = await getImageWithFallback(
          `${import.meta.env.BASE_URL}assets/${timelineId}`,
          "hotel",
          PLACEHOLDER_IMAGES.HOTEL
        );
        setHotelImage(imagePath);
      } catch (error) {
        console.error('Error loading hotel image:', error);
        setHotelImage(PLACEHOLDER_IMAGES.HOTEL);
      }
    };

    const loadHotelContent = async () => {
      const folder = timelineId
        ? `${import.meta.env.BASE_URL}assets/${timelineId}`
        : `${import.meta.env.BASE_URL}assets/default`;
      try {
        const content = await getContentWithFallback(
          folder,
          'content',
          DEFAULT_HOTEL_CONTENT
        );
        setHotelContent(content);
      } catch (error) {
        console.error('Error loading hotel content:', error);
        setHotelContent(DEFAULT_HOTEL_CONTENT);
      }
    };
    
    loadHeroImage();
    loadFoodImage();
    loadHotelImage();
    loadHotelContent();
  }, [timelineId, crmId, navigate]);

  return (
    <div className="flex flex-col">
      {/* Hero Image */}
      <div className="relative w-full h-30 md:h-40">
        <img
          src={heroImage}
          alt="Kondody Hotels"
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

      {/* Upsell Section */}
      <div className="p-3">
        <div 
          className="relative rounded-[15px] overflow-hidden cursor-pointer"
          onClick={() => navigate('facilities')}
        >
          <div 
            className="relative h-40 w-full"
            style={{
              backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url(${foodImage})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
            }}
          >
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white p-4">
              <h3 className="text-base font-semibold mb-1">
                Satisfy your cravings
              </h3>
              <p className="text-sm font-medium mb-3 max-w-xs">
                Discover our locally sourced, cleverly curated menu that has something for everyone.
              </p>
              <Button 
                className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-2 rounded-full font-semibold text-sm"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate('facilities');
                }}
              >
                Read more
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Hotel Information Section */}
      <div className="p-3">
        <div 
          className="relative rounded-lg overflow-hidden cursor-pointer"
          onClick={() => navigate('my-hotel')}
        >
          {/* Hotel Image with Overlay */}
          <div className="relative w-full h-48">
            <img
              src={hotelImage}
              alt="Hotel"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <div className="text-center text-white">
                <h3 className="text-lg font-semibold mb-2">
                  Know more about {propertyName}
                </h3>
                <Button 
                  className="bg-white text-black hover:bg-gray-100 px-4 py-2 rounded-full font-medium text-sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate('my-hotel');
                  }}
                >
                  Explore
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;

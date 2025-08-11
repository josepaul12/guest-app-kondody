import React, { useState, useEffect } from 'react';
import { PLACEHOLDER_IMAGES, getImageWithFallback } from '../utils/paramUtils';
import { useAppContext } from '../contexts/AppContext';

const MyHotelPage: React.FC = () => {
  const { timelineId } = useAppContext();
  const [hotelImage, setHotelImage] = useState(PLACEHOLDER_IMAGES.ROOM);

  useEffect(() => {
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
    loadHotelImage();
  }, []);

  return (
    <div className="flex flex-col">
      {/* Hotel Image */}
      <div className="relative w-full h-60">
        <img
          src={hotelImage}
          alt="Hotel"
          className="w-full h-full object-cover"
        />
      </div>

      {/* Hotel Details */}
      <div className="p-6">
        <h2 className="text-2xl font-semibold">Welcome to Club Mahindra Assonora Resort </h2>
        <p className="text-gray-600 mt-2 text-justify">
        A luxurious nature retreat set in the idyllic highlands, connecting the unforgettable experience of the undulating expanse of mountains, sweeping meadows, meandering green hills and the cuddling fog.
        </p>
        <p className="text-gray-600 mt-2 text-justify">
        Treat yourself to the comforts and opulence of our hospitality and service across our 57 luxurious rooms while you behold yourself to the magnificent sights and tranquillity that Munnar has to offer.
        </p>

        <div className="mt-6">
          <h3 className="font-semibold text-lg mb-2">Amenities</h3>
          <ul className="grid grid-cols-2 gap-2">
            <li className="flex items-center text-sm">
              <span className="w-2 h-2 bg-kondody-secondary rounded-full mr-2"></span>
              Free Wi-Fi
            </li>
            <li className="flex items-center text-sm">
              <span className="w-2 h-2 bg-kondody-secondary rounded-full mr-2"></span>
              Free Parking
            </li>
            <li className="flex items-center text-sm">
              <span className="w-2 h-2 bg-kondody-secondary rounded-full mr-2"></span>
              Room Service
            </li>
            <li className="flex items-center text-sm">
              <span className="w-2 h-2 bg-kondody-secondary rounded-full mr-2"></span>
              Restaurant
            </li>
            <li className="flex items-center text-sm">
              <span className="w-2 h-2 bg-kondody-secondary rounded-full mr-2"></span>
             Swimming Pool
            </li>
            <li className="flex items-center text-sm">
              <span className="w-2 h-2 bg-kondody-secondary rounded-full mr-2"></span>
              Conference/Banquet
            </li>
            <li className="flex items-center text-sm">
              <span className="w-2 h-2 bg-kondody-secondary rounded-full mr-2"></span>
              Spa/Sauna
            </li>
            <li className="flex items-center text-sm">
              <span className="w-2 h-2 bg-kondody-secondary rounded-full mr-2"></span>
              Gym
            </li>            
            <li className="flex items-center text-sm">
              <span className="w-2 h-2 bg-kondody-secondary rounded-full mr-2"></span>
              Air Conditioning/ Heating
            </li>
            <li className="flex items-center text-sm">
              <span className="w-2 h-2 bg-kondody-secondary rounded-full mr-2"></span>
              Dinner Plates/ Utensils
            </li>
            <li className="flex items-center text-sm">
              <span className="w-2 h-2 bg-kondody-secondary rounded-full mr-2"></span>
              Ironing Board on Request
            </li>
            <li className="flex items-center text-sm">
              <span className="w-2 h-2 bg-kondody-secondary rounded-full mr-2"></span>
              LCD/LED TV
            </li>
             <li className="flex items-center text-sm">
              <span className="w-2 h-2 bg-kondody-secondary rounded-full mr-2"></span>
              Microwave
            </li>
             <li className="flex items-center text-sm">
              <span className="w-2 h-2 bg-kondody-secondary rounded-full mr-2"></span>
              Mini-Fridge
            </li>
             <li className="flex items-center text-sm">
              <span className="w-2 h-2 bg-kondody-secondary rounded-full mr-2"></span>
              Safe Locker
            </li>
             <li className="flex items-center text-sm">
              <span className="w-2 h-2 bg-kondody-secondary rounded-full mr-2"></span>
              Tea/Coffee Maker
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default MyHotelPage; 
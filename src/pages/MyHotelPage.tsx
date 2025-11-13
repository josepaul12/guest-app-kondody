import React, { useState, useEffect } from 'react';
import { PLACEHOLDER_IMAGES, getImageWithFallback, getContentWithFallback, DEFAULT_HOTEL_CONTENT } from '../utils/paramUtils';
import { useAppContext } from '../contexts/AppContext';

const MyHotelPage: React.FC = () => {
  const { timelineId } = useAppContext();
  const [hotelImage, setHotelImage] = useState(PLACEHOLDER_IMAGES.ROOM);
  const [hotelContent, setHotelContent] = useState(DEFAULT_HOTEL_CONTENT);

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
    
    loadHotelImage();
    loadHotelContent();
  }, [timelineId]);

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
        <h2 className="text-2xl font-semibold">{hotelContent.title}</h2>
        <p className="text-gray-600 mt-2 text-justify">
          {hotelContent.description1}
        </p>
        <p className="text-gray-600 mt-2 text-justify">
          {hotelContent.description2}
        </p>

        <div className="mt-6">
          <h3 className="font-semibold text-lg mb-2">Amenities</h3>
          <ul className="grid grid-cols-2 gap-2">
            {hotelContent.amenities.map((amenity: string, index: number) => (
              <li key={index} className="flex items-center text-sm">
                <span className="w-2 h-2 bg-kondody-secondary rounded-full mr-2"></span>
                {amenity}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default MyHotelPage; 
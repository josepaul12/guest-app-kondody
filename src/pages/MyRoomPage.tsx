import React, { useState, useEffect } from 'react';
import { useAppContext } from '../contexts/AppContext';
import { PLACEHOLDER_IMAGES, getImageWithFallback } from '../utils/paramUtils';

const MyRoomPage: React.FC = () => {
  const { roomNumber, timelineId } = useAppContext();
  const [roomImage, setRoomImage] = useState(PLACEHOLDER_IMAGES.ROOM);
  
  useEffect(() => {
    const loadRoomImage = async () => {
      if (timelineId) {
        try {
          const imagePath = await getImageWithFallback(
            `${import.meta.env.BASE_URL}assets/${timelineId}`,
            'room',
            PLACEHOLDER_IMAGES.ROOM
          );
          setRoomImage(imagePath);
        } catch (error) {
          console.error('Error loading room image:', error);
          setRoomImage(PLACEHOLDER_IMAGES.ROOM);
        }
      }
    };
    
    loadRoomImage();
  }, [timelineId]);

  return (
    <div className="flex flex-col">
      {/* Room Image */}
      <div className="relative w-full h-60">
        <img
          src={roomImage}
          alt={`Room ${roomNumber}`}
          className="w-full h-full object-cover"
        />
      </div>

      {/* Room Details */}
      <div className="p-6">
        <h2 className="text-2xl font-semibold">Standard Room</h2>
        <p className="text-gray-600 mt-2 text-justify">
          Standard Room guarantees the highest level of relaxation, making it
          the perfect fit for a memorable stay. Cozy and well-appointed Standard
          Room located on the basement floor with convenient lift access just
          one floor above. Ideal for a comfortable stay.
        </p>

        <div className="mt-6">
          <h3 className="font-semibold text-lg mb-2">Room Features</h3>
          <ul className="grid grid-cols-2 gap-2">
            
            
            <li className="flex items-center text-sm">
              <span className="w-2 h-2 bg-kondody-secondary rounded-full mr-2"></span>
              Balcony
            </li>
            <li className="flex items-center text-sm">
              <span className="w-2 h-2 bg-kondody-secondary rounded-full mr-2"></span>
              Air Conditioning
            </li>
            <li className="flex items-center text-sm">
              <span className="w-2 h-2 bg-kondody-secondary rounded-full mr-2"></span>
              Free Wi-Fi
            </li>
            <li className="flex items-center text-sm">
              <span className="w-2 h-2 bg-kondody-secondary rounded-full mr-2"></span>
              Mini Bar
            </li>
            <li className="flex items-center text-sm">
              <span className="w-2 h-2 bg-kondody-secondary rounded-full mr-2"></span>
              Flat-screen TV
            </li>
            <li className="flex items-center text-sm">
              <span className="w-2 h-2 bg-kondody-secondary rounded-full mr-2"></span>
              Private Bathroom
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default MyRoomPage;

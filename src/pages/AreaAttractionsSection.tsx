import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../contexts/AppContext';

const PLACEHOLDER_IMAGE = `${import.meta.env.BASE_URL}assets/images/placeholder.svg`;

interface Attraction {
  name: string;
  image: string;
  content: string;
}

const AreaAttractionsSection: React.FC = () => {
  const [attractions, setAttractions] = useState<Attraction[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { timelineId, reservationId, crmId } = useAppContext();

  useEffect(() => {
    const fetchAttractions = async () => {
      setLoading(true);
      if (!timelineId) {
        setAttractions([]);
        setLoading(false);
        return;
      }

      const baseFolder = `${import.meta.env.BASE_URL}assets/${timelineId}/attractions`;
      const loadedAttractions: Attraction[] = [];

      // Try to load attractions from common folder names
      const commonAttractionFolders = [
        'Bamboo rafting',
        'Boating',
        
      ];

      for (const folderName of commonAttractionFolders) {
        try {
          const imagePath = `${baseFolder}/${folderName}/banner.jpg`;
          const imageResponse = await fetch(imagePath);
          
          if (imageResponse.ok) {
            // Try to find the text file - try multiple variations
            let content = '';
            const possibleTextFiles = [
              `${baseFolder}/${folderName}/attractions.txt`,
              `${baseFolder}/${folderName}/${folderName}.txt`,
              `${baseFolder}/${folderName}/info.txt`,
              `${baseFolder}/${folderName}/content.txt`,
            ];

            for (const textPath of possibleTextFiles) {
              try {
                const textResponse = await fetch(textPath);
                if (textResponse.ok) {
                  const text = await textResponse.text();
                  
                  // Check if the response is HTML (error page) instead of plain text
                  if (text.trim().toLowerCase().startsWith('<!doctype') || 
                      text.trim().toLowerCase().startsWith('<html')) {
                    continue; // Skip this file, it's not a valid text file
                  }
                  
                  const lines = text.split('\n').filter(line => line.trim() !== '');
                  content = lines.length > 0 ? lines[0] : folderName;
                  break;
                }
              } catch (e) {
                // Continue to next possible file
              }
            }

            if (!content) {
              content = folderName;
            }

            loadedAttractions.push({
              name: folderName,
              image: imagePath,
              content: content,
            });
          }
        } catch (e) {
          // Skip this folder if it doesn't exist
          continue;
        }
      }

      setAttractions(loadedAttractions);
      setLoading(false);
    };
    fetchAttractions();
  }, [timelineId]);

  if (loading) {
    return <div className="p-4">Loading attractions...</div>;
  }

  if (attractions.length === 0) return null;

  return (
    <div className="p-2">
      <div className="flex justify-between items-center mb-3">
        <h2 className="text-xl font-semibold">Area Attractions</h2>
        <button
          className="text-primary-600 hover:underline text-sm font-medium"
          onClick={() => navigate('area-attractions')}
        >
          View all &gt;
        </button>
      </div>
      <div className="flex space-x-4 overflow-x-auto pb-2">
        {attractions.map((attraction, index) => (
          <div
            key={index}
            className="relative min-w-[160px] h-28 rounded overflow-hidden shadow bg-white cursor-pointer"
            onClick={() => navigate(`attractions/${encodeURIComponent(attraction.name)}`)}
          >
            <img
              src={attraction.image}
              alt={attraction.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src = PLACEHOLDER_IMAGE;
              }}
            />
            <div className="absolute bottom-2 left-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded">
              {attraction.name}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AreaAttractionsSection;


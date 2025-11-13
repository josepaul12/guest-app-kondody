import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppContext } from '@/contexts/AppContext';
import { ChevronLeft, MapPin } from 'lucide-react';

const PLACEHOLDER_IMAGE = `${import.meta.env.BASE_URL}assets/images/placeholder.svg`;

interface AttractionDetails {
  name: string;
  title: string;
  content: string;
  bannerImage: string;
  distance?: string;
}

const AttractionDetailsPage: React.FC = () => {
  const [attraction, setAttraction] = useState<AttractionDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const { attractionName } = useParams<{ attractionName: string }>();
  const { timelineId } = useAppContext();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAttractionDetails = async () => {
      setLoading(true);
      if (!timelineId || !attractionName) {
        setLoading(false);
        return;
      }

      try {
        const decodedName = decodeURIComponent(attractionName);
        const baseFolder = `${import.meta.env.BASE_URL}assets/${timelineId}/attractions/${decodedName}`;
        
        // Load banner image
        const bannerPath = `${baseFolder}/banner.jpg`;
        const bannerResponse = await fetch(bannerPath);
        
        if (!bannerResponse.ok) {
          setLoading(false);
          return;
        }

        // Try to load content from text file
        let title = decodedName;
        let content = '';
        let distance = '';

        const possibleTextFiles = [
          `${baseFolder}/attractions.txt`,
          `${baseFolder}/${decodedName}.txt`,
          `${baseFolder}/info.txt`,
          `${baseFolder}/content.txt`,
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
              
              const lines = text.split('\n');
              
              // First non-empty line is the title
              const nonEmptyLines = lines.filter(line => line.trim() !== '');
              if (nonEmptyLines.length > 0) {
                title = nonEmptyLines[0].trim();
                // Keep the rest with original formatting
                const titleIndex = lines.indexOf(nonEmptyLines[0]);
                content = lines.slice(titleIndex + 1).join('\n').trim();
              }
              break;
            }
          } catch (e) {
            // Continue to next possible file
          }
        }

        // Try to load distance file if it exists
        try {
          const distanceResponse = await fetch(`${baseFolder}/distance.txt`);
          if (distanceResponse.ok) {
            const distanceText = await distanceResponse.text();
            // Check if it's valid text content
            if (!distanceText.trim().toLowerCase().startsWith('<!doctype') && 
                !distanceText.trim().toLowerCase().startsWith('<html')) {
              distance = distanceText;
            }
          }
        } catch (e) {
          // Distance is optional
        }

        setAttraction({
          name: decodedName,
          title,
          content,
          bannerImage: bannerPath,
          distance: distance.trim(),
        });
      } catch (e) {
        console.error('Error loading attraction:', e);
      } finally {
        setLoading(false);
      }
    };

    fetchAttractionDetails();
  }, [timelineId, attractionName]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading attraction details...</div>
      </div>
    );
  }

  if (!attraction) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <div className="text-lg mb-4">Attraction not found</div>
        <button
          onClick={() => navigate(-1)}
          className="px-4 py-2 bg-primary-600 text-white rounded hover:bg-primary-700"
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header with back button */}
      <div className="sticky top-0 z-10 bg-white shadow-sm">
        <div className="flex items-center p-4">
          <button
            onClick={() => navigate(-1)}
            className="mr-3 p-2 hover:bg-gray-100 rounded-full"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h1 className="text-lg font-semibold truncate">{attraction.name}</h1>
        </div>
      </div>

      {/* Banner Image */}
      <div className="relative w-full h-64 md:h-96">
        <img
          src={attraction.bannerImage}
          alt={attraction.title}
          className="w-full h-full object-cover"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.src = PLACEHOLDER_IMAGE;
          }}
        />
      </div>

      {/* Content */}
      <div className="bg-white rounded-t-3xl -mt-6 relative z-5 p-6">
        {/* Title */}
        <h2 className="text-2xl font-bold text-gray-900 mb-3">
          {attraction.title}
        </h2>

        {/* Distance */}
        {attraction.distance && (
          <div className="flex items-center text-gray-600 mb-4">
            <MapPin className="w-4 h-4 mr-2" />
            <span className="text-sm">{attraction.distance}</span>
          </div>
        )}

        {/* Description */}
        <div className="text-gray-700 leading-relaxed">
          {attraction.content.split('\n').map((paragraph, index) => {
            const trimmedParagraph = paragraph.trim();
            
            // Skip empty lines
            if (!trimmedParagraph) {
              return <div key={index} className="h-3" />;
            }
            
            // Check if line ends with colon (section header)
            if (trimmedParagraph.endsWith(':')) {
              return (
                <h3 key={index} className="font-semibold text-gray-800 mt-4 mb-2">
                  {trimmedParagraph}
                </h3>
              );
            }
            
            // Check if line starts with emoji or special characters (list items/notes)
            if (trimmedParagraph.match(/^[🎫🐅✓•\-⏰📍]/)) {
              return (
                <p key={index} className="text-sm text-gray-600 mb-1">
                  {trimmedParagraph}
                </p>
              );
            }
            
            // Check if it's a time (like 7:30 AM)
            if (trimmedParagraph.match(/^\d+:\d+\s*(AM|PM|am|pm)?$/)) {
              return (
                <p key={index} className="text-sm text-gray-600 ml-4 mb-1">
                  {trimmedParagraph}
                </p>
              );
            }
            
            // Regular paragraph with text justification
            return (
              <p key={index} className="text-gray-700 mt-2 text-justify">
                {trimmedParagraph}
              </p>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default AttractionDetailsPage;


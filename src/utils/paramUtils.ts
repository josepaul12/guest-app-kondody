/**
 * Returns the asset path based on the timelineId
 * Falls back to default assets if no timelineId is provided
 */
export const getAssetPath = (
  timelineId: string | null,
  assetName: string
): string => {
  if (timelineId) {
    return `${import.meta.env.BASE_URL}assets/${timelineId}/${assetName}`;
  }
  return `${import.meta.env.BASE_URL}assets/default/${assetName}`;
};

/**
 * Attempts to load an image from the specified path with multiple extension fallbacks
 * Falls back to a default image if all attempts fail
 */
export const getImageWithFallback = async (
  basePath: string,
  assetName: string,
  fallbackImage: string
): Promise<string> => {
  // Try common image extensions
  const extensions = ['png', 'jpg', 'jpeg', 'webp', 'svg'];
  
  // Create promises for each possible extension
  const imagePromises = extensions.map(ext => {
    return new Promise<string | null>((resolve) => {
      const img = new Image();
      const path = `${basePath}/${assetName}.${ext}`;
      
      img.onload = () => resolve(path);
      img.onerror = () => resolve(null);
      img.src = path;
    });
  });
  
  // Use Promise.race to get the first successful image load
  try {
    const results = await Promise.all(imagePromises);
    // Find the first successful load (non-null result)
    const validPath = results.find(result => result !== null);
    
    if (validPath) {
      return validPath;
    }
  } catch (error) {
    console.error("Error loading images:", error);
  }
  
  // If no valid image is found, return the fallback
  return fallbackImage;
};

// For this implementation, we'll use placeholder images
// In a real app, these would be replaced with actual images from the server
export const PLACEHOLDER_IMAGES = {
  LOGO: `${import.meta.env.BASE_URL}assets/images/placeholder.svg`,
  HOME: `${import.meta.env.BASE_URL}assets/images/placeholder.svg`,
  ROOM: `${import.meta.env.BASE_URL}assets/images/placeholder.svg`,
  HOTEL: `${import.meta.env.BASE_URL}assets/images/placeholder.svg`,
  FOOD: `${import.meta.env.BASE_URL}assets/images/food-image.jpg`,
};

// Default hotel content fallback
export const DEFAULT_HOTEL_CONTENT = {
  title: "Welcome to  Kondody Hotels",
  description1: "A luxurious nature retreat set in the idyllic highlands, connecting the unforgettable experience of the undulating expanse of mountains, sweeping meadows, meandering green hills and the cuddling fog.",
  description2: "Treat yourself to the comforts and opulence of our hospitality and service across our 57 luxurious rooms while you behold yourself to the magnificent sights and tranquillity that Munnar has to offer.",
  amenities: [
    "Free Wi-Fi",
    "Free Parking", 
    "Room Service",
    "Restaurant",
    "Swimming Pool",
    "Conference/Banquet",
    "Spa/Sauna",
    "Gym",
    "Air Conditioning/Heating",
    "Dinner Plates/Utensils",
    "Ironing Board on Request",
    "LCD/LED TV",
    "Microwave",
    "Mini-Fridge",
    "Safe Locker",
    "Tea/Coffee Maker"
  ]
};

/**
 * Attempts to load content from a text file with fallback to default content
 */
export const getContentWithFallback = async (
  basePath: string,
  contentName: string,
  fallbackContent: any
): Promise<any> => {
  try {
    const response = await fetch(`${basePath}/${contentName}.txt`);
    if (response.ok) {
      const textContent = await response.text();
      // Parse the text content - assuming it's formatted with sections
      const lines = textContent.split('\n').filter(line => line.trim());
      
      // Extract title (first line)
      const title = lines[0] || fallbackContent.title;
      
      // Extract descriptions (next two non-empty lines)
      const description1 = lines[1] || fallbackContent.description1;
      const description2 = lines[2] || fallbackContent.description2;
      
      // Extract amenities (remaining lines)
      const amenities = lines.slice(3).length > 0 ? lines.slice(3) : fallbackContent.amenities;
      
      return {
        title,
        description1,
        description2,
        amenities
      };
    }
  } catch (error) {
    console.error(`Error loading ${contentName} content:`, error);
  }
  
  // Return fallback content if loading fails
  return fallbackContent;
};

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
  HOTEL: `${import.meta.env.BASE_URL}assets/images/placeholder.svg`
};

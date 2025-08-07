// Utility functions for session storage

/**
 * Stores a value in session storage as JSON
 * @param {string} key - The key to store the value under
 * @param {unknown} value - The value to store
 */
export function setSessionData(key: string, value: unknown): void {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error('Error setting session storage:', error);
  }
}

/**
 * Retrieves a value from session storage and parses it as JSON
 * @param {string} key - The key to retrieve
 * @returns {T | null} - The parsed value, or null if not found or error
 */
export function getSessionData<T = unknown>(key: string): T | null {
  try {
    const item = sessionStorage.getItem(key);
    return item ? (JSON.parse(item) as T) : null;
  } catch (error) {
    console.error('Error getting session storage:', error);
    return null;
  }
} 
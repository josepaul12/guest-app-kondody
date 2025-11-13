
/**
 * Central configuration file for all API URLs
 * Uses environment variables to determine which URLs to use
 */

interface ApiUrls {
  crmURL: string;
  woUrl: string;
  pmsURL: string;
  irdURL: string;
  logBookURL: string;
  gemURL: string;
  feedbackURL: string;
}

// Get environment variables from Vite
const apiUrls: ApiUrls = {
  crmURL: import.meta.env.VITE_CRM_URL || 'https://demo.crm.instio.co/',
  woUrl: import.meta.env.VITE_WO_URL || 'https://demo.wo.instio.co/api/',
  pmsURL: import.meta.env.VITE_PMS_URL || 'https://demo.pms.instio.co/api/pms/v2',
  irdURL: import.meta.env.VITE_IRD_URL || 'https://demo.order.instio.co/api/',
  logBookURL: import.meta.env.VITE_LOGBOOK_URL || 'https://demo.logbook.instio.co/api/',
  gemURL: import.meta.env.VITE_GEM_URL || 'https://demo.gem.instio.co/api/',
  feedbackURL: import.meta.env.VITE_FEEDBACK_URL || 'https://demo.experience.instio.co/api/',
};

// Log the current environment and API URLs in development mode
if (import.meta.env.DEV) {
  console.log('Current environment:', import.meta.env.MODE);
  console.log('API URLs:', apiUrls);
}

export default apiUrls;

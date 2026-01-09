import apiUrls from '../config/apiUrls';
import { showLoader, hideLoader } from '../components/loaderController';

function withLoader<T>(fn: () => Promise<T>): Promise<T> {
  showLoader();
  return fn()
    .finally(() => {
      hideLoader();
    });
}

/**
 * Example API service that demonstrates how to use the centralized API URLs
 */
export const ApiService = {
  // CRM related API calls
  crm: {
    getCustomers: async () => withLoader(async () => {
      const response = await fetch(`${apiUrls.crmURL}customers`);
      return response.json();
    }),
  },
  
  // Work Order related API calls
  workOrder: {
    getOrders: async () => withLoader(async () => {
      const response = await fetch(`${apiUrls.woUrl}orders`);
      return response.json();
    }),
    getAmenitiesServices: async (companyId: string, siteId: string) => withLoader(async () => {
      const url = `${apiUrls.woUrl}wo-attributes?companyId=${companyId}&siteId=${siteId}&isRoot=true`;
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
        },
      });
      return response.json();
    }),
    getServiceDetails: async (id: string) => withLoader(async () => {
      const url = `${apiUrls.woUrl}wo-attributes/${id}`;
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
        },
      });
      return response.json();
    }),
    getServiceIconUrl: (icon: string) => {
      if (!icon) return '';
      return `${apiUrls.woUrl}wo/general/images?filename=${icon}`;
    },
    submitWorkOrder: async (payload: WorkOrderPayload, crmId: string) => withLoader(async () => {
      const url = `${apiUrls.woUrl}customer/wo`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'customerid': crmId,
        },
        body: JSON.stringify(payload),
      });
      return response.json();
    }),
    getCustomerRequests: async (companyId: string, siteId: string, referenceId: string, initiatedById: string) => withLoader(async () => {
      const url = `${apiUrls.woUrl}customer/search?workOrderStatuses=NEW&workOrderStatuses=OPEN&workOrderStatuses=ON_HOLD&workOrderStatuses=IN_PROGRESS&workOrderStatuses=WAITING&workOrderStatuses=CLOSED&source=PMS&referenceId=${referenceId}&companyId=${companyId}&siteId=${siteId}&initiatedById=${initiatedById}`;
      const response = await fetch(url, {
        headers: {
          "Content-Type": "application/json",
          'customerid': initiatedById,
        },
      });
      return response.json();
    }),
    getRating: async (id: number) => withLoader(async () => {
      const res = await fetch(`${apiUrls.woUrl}rating/${id}`, {
        headers: {
          "Content-Type": "application/json"
        },
      });
      if (!res.ok) return null;
      const data = await res.json();
      if (data && data.data && typeof data.data.rating === 'number') {
        return { rating: data.data.rating, comment: data.data.comment };
      }
      return null;
    }),
    submitRating: async (workOrderId: number, rating: number, comment: string, initiatedById: string) => withLoader(async () => {
      const url = `${apiUrls.woUrl}rating/${workOrderId}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ rating, comment, initiatedById }),
      });
      return response.json();
    }),
    submitFeedback: async (payload: any) => withLoader(async () => {
      const url = `${apiUrls.feedbackURL}in-stay-feedback`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      return response.json();
    }),
    placeOrder: async (payload: any) => withLoader(async () => {
      const url = `${apiUrls.irdURL}orders`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      return response.json();
    }),
    searchOrders: async (payload: any) => withLoader(async () => {
      const url = `${apiUrls.irdURL}orders/search`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      return response.json();
    }),
    getOrderById: async (orderId: string) => withLoader(async () => {
      const url = `${apiUrls.irdURL}orders/${orderId}`;
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      return response.json();
    }),
    getMenuCategories: async (companyId: string, siteId: string) => withLoader(async () => {
      const url = `${apiUrls.irdURL}category?companyId=${companyId}&siteId=${siteId}`;
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
        },
      });
      return response.json();
    }),
    getMenuItems: async (companyId: string, siteId: string, categoryId: string) => withLoader(async () => {
      const url = `${apiUrls.irdURL}items?companyId=${companyId}&siteId=${siteId}&categoryId=${categoryId}`;
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
        },
      });
      return response.json();
    }),
    searchServices: async (companyId: string, siteId: string, query: string) => withLoader(async () => {
      const url = `${apiUrls.woUrl}wo-attributes/search?companyId=${companyId}&siteId=${siteId}&search=${encodeURIComponent(query)}`;
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
        },
      });
      return response.json();
    }),
  },
  
  // Property Management System related API calls
  pms: {
    getRooms: async () => withLoader(async () => {
      const response = await fetch(`${apiUrls.pmsURL}/rooms`);
      return response.json();
    }),
    getReservationInfo: async (reservationId: string, crmId: string) => withLoader(async () => {
      const response = await fetch(`${apiUrls.pmsURL}/reservation/${reservationId}/${crmId}/info`);
      return response.json();
    }),
    getTimelineInfo: async (timelineId: string) => withLoader(async () => {
      const response = await fetch(`${apiUrls.pmsURL}/timeline/${timelineId}/info`);
      return response.json();
    }),
    updateRoomInfo: async (
      reservationId: string,
      subReId: string,
      name: string,
      phone: string,
      email: string
    ) => withLoader(async () => {
      const response = await fetch(
        `${apiUrls.pmsURL}/internal/room_info/update`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            reId: reservationId,
            subReservationId: subReId,
            name,
            phone,
            email,
          }),
        }
      );
      return response.json();
    }),
    getRoomInfo: async (reservationId: string, subReId: string) => {
      try {
        const response = await fetch(`${apiUrls.pmsURL}/room_info/${reservationId}/${subReId}`);
        const data = await response.json();
        if (data && data.status && data.data) {
          return data.data;
        }
        return null;
      } catch (e) {
        return null;
      }
    },
  },
  
  // In-Room Dining related API calls
  ird: {
    getMenu: async () => withLoader(async () => {
      const response = await fetch(`${apiUrls.irdURL}menu`);
      return response.json();
    }),
  },
  
  // Logbook related API calls
  logBook: {
    getLogs: async () => withLoader(async () => {
      const response = await fetch(`${apiUrls.logBookURL}logs`);
      return response.json();
    }),
    getActivities: async (companyId: string, siteId: string) => withLoader(async () => {
      try {
        const response = await fetch(`${apiUrls.logBookURL}department/activities-master?companyId=${companyId}&siteId=${siteId}`);
        if (!response.ok) return [];
        const result = await response.json();
        if (result && result.code === 200 && Array.isArray(result.data)) {
          return result.data;
        }
        return [];
      } catch (e) {
        return [];
      }
    }),
    getActivityImageUrl: (bannerImg: string) => {
      if (!bannerImg) return '';
      return `${apiUrls.logBookURL}general/image?filename=${encodeURIComponent(bannerImg)}`;
    },
    getActivityDetails: async (id: string) => withLoader(async () => {
      try {
        const response = await fetch(`${apiUrls.logBookURL}department/activities-master/${id}`);
        if (!response.ok) return null;
        const result = await response.json();
        if (result && result.code === 200 && result.data) {
          return result.data;
        }
        return null;
      } catch (e) {
        return null;
      }
    }),
  },
  
  // GEM related API calls
  gem: {
    getFacilitiesList: async (companyId: string, siteId: string) => withLoader(async () => {
      const response = await fetch(`${apiUrls.gemURL}facility/list`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          companyId,
          siteId,
          status: 'ENABLED',
        }),
      });
      return response.json();
    }),
    getFacilityImageUrl: (entityLogoPath: string) => {
      if (!entityLogoPath) return '';
      return `${apiUrls.gemURL}instio/images/${entityLogoPath}`;
    },
    getFacilityDetails: async (facilityId: string) => withLoader(async () => {
      const response = await fetch(`${apiUrls.gemURL}facility/${facilityId}`);
      return response.json();
    }),
  },
};

// Type for the work order payload
export interface WorkOrderPayload {
  comment: string;
  companyId: string;
  siteId: string;
  description: string;
  guestReferenceId: string;
  initiatedById: string;
  location: string;
  notifyCustomer: boolean;
  priority: number;
  referenceId: string;
  service: string;
  source: string;
  timelineId: string;
  workOrderType: string;
}

import React, { createContext, useContext, useState, useEffect } from 'react';
import { getSessionData } from "@/utils/sessionStorageUtils";
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { ApiService } from "@/services/api";

type AppContextType = {
  timelineId: string | null;
  reservationId: string | null;
  crmId: string | null;
  guestName: string;
  roomNumber: string;
  isLoaded: boolean;
  isSidebarOpen: boolean;
  propertyName: string;
  companyId: string | null;
  siteId: string | null;
  subReId: string | null;
  cart: { [key: string]: number };
  cartItemCount: number;
  toggleSidebar: () => void;
  addToCart: (itemId: string) => void;
  removeFromCart: (itemId: string) => void;
  clearCart: () => void;
};

function getDefaultState(overrides?: Partial<AppContextType>): AppContextType {
  return {
    timelineId: null,
    reservationId: null,
    crmId: null,
    guestName: 'Guest',
    roomNumber: '101',
    isLoaded: false,
    isSidebarOpen: false,
    propertyName: 'Kondody Hotels & Resorts',
    companyId: null,
    siteId: null,
    subReId: null,
    cart: {},
    cartItemCount: 0,
    toggleSidebar: () => {},
    addToCart: () => {},
    removeFromCart: () => {},
    clearCart: () => {},
    ...overrides,
  };
}

const defaultContext = getDefaultState();

const AppContext = createContext<AppContextType>(defaultContext);

export const useAppContext = () => useContext(AppContext);

export type PmsRoom = {
  firstName?: string;
  room?: string;
  subReservationId?: string;
  status?: string;
};

export type PmsData = {
  rooms?: PmsRoom[];
};

function extractGuestInfo(pmsData: PmsData | null) {
  let guestName = 'Guest';
  let roomNumber = '101';
  if (pmsData && pmsData.rooms && pmsData.rooms[0]) {
    guestName = pmsData.rooms[0].firstName || guestName;
    roomNumber = pmsData.rooms[0].room || roomNumber;
  }
  return { guestName, roomNumber };
}

function handlePmsDataReady(setState: React.Dispatch<React.SetStateAction<ReturnType<typeof getDefaultState>>>) {
  const updatedPmsData = getSessionData<PmsData>('pmsData');
  const { guestName: updatedGuestName, roomNumber: updatedRoomNumber } = extractGuestInfo(updatedPmsData);
  setState(prev => ({
    ...prev,
    guestName: updatedGuestName,
    roomNumber: updatedRoomNumber,
    isLoaded: true,
  }));
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { timelineId, reservationId, crmId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  // Extract subReId from query params
  const searchParams = new URLSearchParams(location.search);
  const subReId = searchParams.get("subReId");

  const [state, setState] = useState(
    getDefaultState({
      timelineId: timelineId || null,
      reservationId: reservationId || null,
      crmId: crmId || null,
      subReId: subReId || null,
    })
  );

  const lastFetchedReservation = React.useRef<{ reservationId: string | null, crmId: string | null } | null>(null);
  const lastFetchedTimeline = React.useRef<string | null>(null);

  useEffect(() => {
    // Only call API if reservationId and crmId are present and haven't been fetched in this session
    if (
      reservationId &&
      crmId &&
      (
        !lastFetchedReservation.current ||
        lastFetchedReservation.current.reservationId !== reservationId ||
        lastFetchedReservation.current.crmId !== crmId
      )
    ) {
      ApiService.pms
        .getReservationInfo(reservationId, crmId)
        .then((response) => {
          if (response && response.data === "No reservation") {
            navigate("/error", { replace: true });
            return;
          }
          // Check for checked out sub-reservation
          if (
            response &&
            response.data &&
            Array.isArray(response.data.rooms) &&
            subReId
          ) {
            const foundCheckedOut = response.data.rooms.some(
              (item: PmsRoom) =>
                item.subReservationId === subReId && item.status === "checkOut"
            );
            if (foundCheckedOut) {
              navigate("/checkedout", { replace: true });
              return;
            }
          }
          if (response && response.data) {
            // Set session storage as before
            sessionStorage.setItem("pmsData", JSON.stringify(response.data));
            window.dispatchEvent(new Event("pmsDataReady"));
            setState((prev) => ({
              ...prev,
              isLoaded: true,
            }));
            // Track that we've fetched this reservationId+crmId
            lastFetchedReservation.current = { reservationId, crmId };
          }
        })
        .catch((err) => {
          console.error("Failed to fetch PMS data:", err);
          navigate("/error", { replace: true });
        });
    }
  }, [reservationId, crmId, navigate, subReId]);

  useEffect(() => {
    // Only call API if timelineId is present and hasn't been fetched in this session
    if (
      timelineId &&
      lastFetchedTimeline.current !== timelineId
    ) {
      ApiService.pms
        .getTimelineInfo(timelineId)
        .then((response) => {
          if (
            response &&
            response.data &&
            response.data.companyId &&
            response.data.siteId
          ) {
            setState((prev) => ({
              ...prev,
              isLoaded: true,
              propertyName: response.data.name,
              companyId: response.data.companyId,
              siteId: response.data.siteId,
            }));
            // Track that we've fetched this timelineId
            lastFetchedTimeline.current = timelineId;
          } else {
            navigate("/error", { replace: true });
          }
        })
        .catch((err) => {
          console.error("Failed to fetch timeline data:", err);
          navigate("/error", { replace: true });
        });
    }
  }, [timelineId, navigate]);

  // Sync state with session storage and listen for PMS data updates
  useEffect(() => {
    const pmsData = getSessionData<PmsData>("pmsData");
    const { guestName, roomNumber } = extractGuestInfo(pmsData);

    setState((prev) => ({
      ...prev,
      timelineId: timelineId || null,
      reservationId: reservationId || null,
      crmId: crmId || null,
      guestName,
      roomNumber,
      subReId: subReId || null,
    }));

    const eventHandler = () => handlePmsDataReady(setState);
    window.addEventListener("pmsDataReady", eventHandler);
    return () => {
      window.removeEventListener("pmsDataReady", eventHandler);
    };
  }, [timelineId, reservationId, crmId, subReId]);

  const toggleSidebar = () => {
    setState((prev) => ({ ...prev, isSidebarOpen: !prev.isSidebarOpen }));
  };

  const addToCart = (itemId: string) => {
    setState((prev) => {
      const newCart = { ...prev.cart };
      newCart[itemId] = (newCart[itemId] || 0) + 1;
      const cartItemCount = Object.values(newCart).reduce((sum, count) => sum + count, 0);
      return { ...prev, cart: newCart, cartItemCount };
    });
  };

  const removeFromCart = (itemId: string) => {
    setState((prev) => {
      const newCart = { ...prev.cart };
      if (newCart[itemId] > 1) {
        newCart[itemId] -= 1;
      } else {
        delete newCart[itemId];
      }
      const cartItemCount = Object.values(newCart).reduce((sum, count) => sum + count, 0);
      return { ...prev, cart: newCart, cartItemCount };
    });
  };

  const clearCart = () => {
    setState((prev) => ({ ...prev, cart: {}, cartItemCount: 0 }));
  };

  return (
    <AppContext.Provider
      value={{
        ...state,
        toggleSidebar,
        addToCart,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

import React from 'react';
import { useState } from "react";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HashRouter, Routes, Route } from "react-router-dom";
import { AppProvider } from "./contexts/AppContext";
import HomePage from "./pages/HomePage";
import NotFound from "./pages/NotFound";
import MainLayout from "./components/layouts/MainLayout";
import ComplaintsPage from './pages/ComplaintsPage';
import GroupDetailsPage from './pages/GroupDetailsPage';
import ElementDetailsPage from './pages/ElementDetailsPage';
import RequestAService from "./pages/RequestAService";
import MyRequests from "./pages/MyRequests";
import AllActivitiesPage from './pages/AllActivitiesPage';
import AreaAttractions from './pages/AreaAttractions';
import ActivityDetailsPage from './pages/ActivityDetailsPage';
import AttractionDetailsPage from './pages/AttractionDetailsPage';
import AllFacilities from './pages/AllFacilities';
import FacilityDetailsPage from './pages/FacilityDetailsPage';
import ErrorPage from "./pages/ErrorPage";
import MyHotelPage from "./pages/MyHotelPage";
import ProfilePage from "./pages/ProfilePage";
import FeedbackInstant from "./pages/FeedbackInstant";
import Order from "./pages/Order";
import Items from "./pages/Items";
import Item1 from "./pages/Item1";
import CartPage from "./pages/CartPage";
import MyOrders from "./pages/MyOrders";
import OrderDetails from "./pages/OrderDetails";
import { LoaderProvider, useLoader } from './components/LoaderContext';
import Loader from './components/Loader';
import CheckedOut from "./pages/CheckedOut";

const queryClient = new QueryClient();

const AppContent = () => {
  const { loading } = useLoader();
  return (
    <>
      {loading && <Loader />}
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <HashRouter>
            <Routes>
              <Route
                path=":timelineId/:reservationId/:crmId"
                element={
                  <AppProvider>
                    <MainLayout />
                  </AppProvider>
                }
              >
                <Route index element={<HomePage />} />
                <Route path="my-hotel" element={<MyHotelPage />} />
                <Route path="all-services" element={<ComplaintsPage />} />
                <Route path="my-requests" element={<MyRequests />} />
                <Route path="request-a-service" element={<RequestAService />} />
                <Route path="activities" element={<AllActivitiesPage />} />
                <Route path="area-attractions" element={<AreaAttractions />} />
                <Route
                  path="activities/:id"
                  element={<ActivityDetailsPage />}
                />
                <Route
                  path="attractions/:attractionName"
                  element={<AttractionDetailsPage />}
                />
                <Route path="groupDetails/:id" element={<GroupDetailsPage />} />
                <Route
                  path="elementDetails/:id"
                  element={<ElementDetailsPage />}
                />
                <Route path="facilities" element={<AllFacilities />} />
                <Route
                  path="facilities/:id"
                  element={<FacilityDetailsPage />}
                />
                <Route path="feedback-instant" element={<FeedbackInstant />} />
                <Route path="order" element={<Order />} />
                <Route path="category/:categoryId" element={<Items />} />
                <Route path="item1/:categoryId" element={<Item1 />} />
                <Route path="cart" element={<CartPage />} />
                <Route path="my-orders" element={<MyOrders />} />
                <Route path="order-details/:orderId" element={<OrderDetails />} />

                {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                <Route path="*" element={<NotFound />} />
              </Route>
              <Route
                path=":timelineId/:reservationId/profile"
                element={<ProfilePage />}
              />
              <Route path="checkedout" element={<CheckedOut />} />
              <Route path="*" element={<ErrorPage />} />
            </Routes>
          </HashRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </>
  );
};

const App = () => (
  <LoaderProvider>
    <AppContent />
  </LoaderProvider>
);

export default App;

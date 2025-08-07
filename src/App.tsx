import React from 'react';
import { useState } from "react";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HashRouter, Routes, Route } from "react-router-dom";
import { AppProvider } from "./contexts/AppContext";
import HomePage from "./pages/HomePage";
import MyRoomPage from "./pages/MyRoomPage";
import NotFound from "./pages/NotFound";
import MainLayout from "./components/layouts/MainLayout";
import AllServicesPage from './pages/AllServicesPage';
import GroupDetailsPage from './pages/GroupDetailsPage';
import ElementDetailsPage from './pages/ElementDetailsPage';
import MyRequests from "./pages/MyRequests";
import AllActivitiesPage from './pages/AllActivitiesPage';
import ActivityDetailsPage from './pages/ActivityDetailsPage';
import AllFacilities from './pages/AllFacilities';
import FacilityDetailsPage from './pages/FacilityDetailsPage';
import ErrorPage from "./pages/ErrorPage";
import MyHotelPage from "./pages/MyHotelPage";
import ProfilePage from "./pages/ProfilePage";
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
                <Route path="my-room" element={<MyRoomPage />} />
                <Route path="my-hotel" element={<MyHotelPage />} />
                <Route path="all-services" element={<AllServicesPage />} />
                <Route path="my-requests" element={<MyRequests />} />
                <Route path="activities" element={<AllActivitiesPage />} />
                <Route
                  path="activities/:id"
                  element={<ActivityDetailsPage />}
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

import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAppContext } from '../contexts/AppContext';

const Index = () => {
  const navigate = useNavigate();
  const { timelineId, reservationId, crmId } = useAppContext();
  const basePath = `/${timelineId}/${reservationId}/${crmId}`;

  useEffect(() => {
    // Redirect to home page
    navigate(basePath);
  }, [navigate, basePath]);

  return <div className="min-h-screen flex items-center justify-center">Redirecting...</div>;
};

export default Index;

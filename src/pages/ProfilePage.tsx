import React, { useState, useEffect } from 'react';
import { useAppContext } from '@/contexts/AppContext';
import { ApiService } from '@/services/api';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { toast } from "sonner";
import { PLACEHOLDER_IMAGES, getImageWithFallback } from "../utils/paramUtils";

const ProfilePage: React.FC = () => {
  const [form, setForm] = useState({ name: '', phone: '', email: '' });
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; phone?: string; email?: string }>({});
  const { timelineId, reservationId, crmId } = useParams();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const subReId = searchParams.get("subReId");
  const [logoImage, setLogoImage] = useState(PLACEHOLDER_IMAGES.LOGO);
  const [heroImage, setHeroImage] = useState(PLACEHOLDER_IMAGES.HOME);
  const [propertyName, setPropertyName] = useState("");
  const navigate = useNavigate();
  

  useEffect(() => {
    const fetchRoomInfo = async () => {
      if (reservationId && subReId) {
        const data = await ApiService.pms.getRoomInfo(reservationId, subReId);
        if (data === 'Requested resource not found') {
          navigate('/error');
          return;
        }
        if (data && data.firstName) {
          setForm(prev => ({ ...prev, name: data.firstName }));
        }
      }else{
        console.log("missing reservationId or subReId");
        navigate('/error');
        return;
      }
    };
    fetchRoomInfo();
  }, [reservationId, subReId]);

  useEffect(() => {
    const loadLogoImage = async () => {
      const folder = timelineId
        ? `${import.meta.env.BASE_URL}assets/${timelineId}`
        : `${import.meta.env.BASE_URL}assets/default`;
      try {
        const imagePath = await getImageWithFallback(
          folder,
          "logo",
          PLACEHOLDER_IMAGES.LOGO
        );
        setLogoImage(imagePath);
      } catch (error) {
        console.error("Error loading logo image:", error);
        setLogoImage(PLACEHOLDER_IMAGES.LOGO);
      }
    };
    const loadHeroImage = async () => {
      const folder = timelineId
        ? `${import.meta.env.BASE_URL}assets/${timelineId}`
        : `${import.meta.env.BASE_URL}assets/default`;
      try {
        const imagePath = await getImageWithFallback(
          folder,
          "home",
          PLACEHOLDER_IMAGES.HOME
        );
        setHeroImage(imagePath);
      } catch (error) {
        console.error("Error loading hero image:", error);
        setHeroImage(PLACEHOLDER_IMAGES.HOME);
      }
    };
    ApiService.pms
        .getTimelineInfo(timelineId)
        .then((response) => {
          if (response && response.data && response.data.name) {
            setPropertyName(response.data.name);
          }
        })
        .catch((error) => {
          console.error("Error loading timeline info:", error);
        });

    loadHeroImage();

    loadLogoImage();
  }, [timelineId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    const newErrors: { name?: string; phone?: string; email?: string } = {};
    if (!form.name.trim()) newErrors.name = 'Name is required.';
    if (!form.phone.trim() && !form.email.trim()) {
      newErrors.phone = 'Phone or Email is required.';
      newErrors.email = 'Phone or Email is required.';
    }
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;
    if (!reservationId || !subReId || !timelineId) {
      toast.error('Reservation ID, Sub Reservation ID, or Timeline ID missing.');
      return;
    }
    try {
      const response = await ApiService.pms.updateRoomInfo(
        reservationId,
        subReId,
        form.name,
        form.phone,
        form.email
      );
      if (response.status && response.data && response.data.companyCRMId) {
        navigate(`/${timelineId}/${reservationId}/${response.data.companyCRMId}`);
      } else {
        toast.error('Error updating profile.');
      }
    } catch (error) {
      toast.error('Failed to update profile.');
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "rgb(26 31 44 / var(--tw-bg-opacity, 1))",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <img
        src={logoImage}
        alt="Kondody Hotels & Resorts"
        className="h-8 object-contain"
      />
      <div className="relative w-full h-60 md:h-80">
        <img
          src={heroImage}
          alt="Kondody Hotels & Resorts"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-end">
          <div className="p-4 text-white">
            <h1 className="text-2xl font-bold">{propertyName}</h1>
          </div>
        </div>
      </div>
      <div
        style={{
          width: "100%",
          background: "#fff",
          boxShadow: "0 8px 32px 0 rgba(31, 38, 135, 0.15)",
          padding: 32,
          border: "none",
        }}
      >
        <h2 style={{ textAlign: "left", marginBottom: 20, paddingTop: 10 }}>
          Please enter following details to continue
        </h2>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 24 }}>
            <label
              style={{
                fontWeight: 500,
                color: "#333",
                marginBottom: 6,
                display: "block",
              }}
            >
              Name:
            </label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              style={{
                width: "100%",
                padding: "12px 14px",
                borderRadius: 8,
                border: "1px solid #d1d5db",
                background: "#f9fafb",
                fontSize: 16,
                outline: "none",
                transition: "border 0.2s",
                marginBottom: 2,
              }}
              onFocus={(e) => (e.target.style.border = "1.5px solid #6366f1")}
              onBlur={(e) => (e.target.style.border = "1px solid #d1d5db")}
            />
            {submitted && errors.name && (
              <div style={{ color: "#ef4444", fontSize: 13, marginTop: 4 }}>
                {errors.name}
              </div>
            )}
          </div>
          <div style={{ marginBottom: 24 }}>
            <label
              style={{
                fontWeight: 500,
                color: "#333",
                marginBottom: 6,
                display: "block",
              }}
            >
              Phone:
            </label>
            <input
              type="tel"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              style={{
                width: "100%",
                padding: "12px 14px",
                borderRadius: 8,
                border: "1px solid #d1d5db",
                background: "#f9fafb",
                fontSize: 16,
                outline: "none",
                transition: "border 0.2s",
                marginBottom: 2,
              }}
              onFocus={(e) => (e.target.style.border = "1.5px solid #6366f1")}
              onBlur={(e) => (e.target.style.border = "1px solid #d1d5db")}
            />
          </div>
          <div style={{ marginBottom: 32 }}>
            <label
              style={{
                fontWeight: 500,
                color: "#333",
                marginBottom: 6,
                display: "block",
              }}
            >
              Email:
            </label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              style={{
                width: "100%",
                padding: "12px 14px",
                borderRadius: 8,
                border: "1px solid #d1d5db",
                background: "#f9fafb",
                fontSize: 16,
                outline: "none",
                transition: "border 0.2s",
                marginBottom: 2,
              }}
              onFocus={(e) => (e.target.style.border = "1.5px solid #6366f1")}
              onBlur={(e) => (e.target.style.border = "1px solid #d1d5db")}
            />
            {submitted && errors.email && (
              <div style={{ color: "#ef4444", fontSize: 13, marginTop: 4 }}>
                {errors.email}
              </div>
            )}
          </div>
          <button
            type="submit"
            style={{
              padding: "12px 0",
              width: "100%",
              borderRadius: 8,
              background: "linear-gradient(90deg, #6366f1 0%, #60a5fa 100%)",
              color: "#fff",
              fontWeight: 600,
              fontSize: 16,
              border: "none",
              boxShadow: "0 2px 8px rgba(99,102,241,0.08)",
              cursor: "pointer",
              transition: "background 0.2s",
            }}
          >
            Submit
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage; 
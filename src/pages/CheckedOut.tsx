import React from "react";

const CheckedOut: React.FC = () => {
  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100vw",
        background: "linear-gradient(135deg, #f8fafc 0%, #e0e7ff 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem",
      }}
    >
      <div
        style={{
          background: "#fff",
          borderRadius: "1.5rem",
          boxShadow: "0 8px 32px 0 rgba(31, 38, 135, 0.15)",
          padding: "2.5rem 2rem",
          maxWidth: 400,
          width: "100%",
          textAlign: "center",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <svg
          width="80"
          height="80"
          viewBox="0 0 80 80"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ marginBottom: "1.5rem" }}
        >
          <circle cx="40" cy="40" r="40" fill="#6366F1" fillOpacity="0.1" />
          <path
            d="M28 41.5L37 50.5L54 33.5"
            stroke="#6366F1"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <h1
          style={{
            fontSize: "2rem",
            fontWeight: 700,
            color: "#3730A3",
            marginBottom: "0.75rem",
            lineHeight: 1.2,
          }}
        >
          You have checked out!
        </h1>
        <p
          style={{
            fontSize: "1.1rem",
            color: "#4B5563",
            marginBottom: 0,
            lineHeight: 1.5,
          }}
        >
          Thank you for staying with us.<br />
          We hope you had a wonderful experience.
        </p>
      </div>
    </div>
  );
};

export default CheckedOut; 
import React from "react";

const ErrorPage = () => {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      }}
    >
      <div
        style={{
          background: "none",
          borderRadius: "16px",
          boxShadow: "none",
          padding: "2.5rem 3rem",
          minWidth: "340px",
          textAlign: "center",
        }}
      >
        <h1
          style={{
            color: "#22223b",
            marginBottom: "0.5rem",
            fontSize: "2rem",
            fontWeight: 700,
            letterSpacing: "0.02em",
          }}
        >
          Unauthorized
        </h1>
        <p
          style={{
            color: "#4a4e69",
            fontSize: "1.15rem",
            marginBottom: 0,
            lineHeight: 1.6,
          }}
        >
          You do not have permission to view this page.
        </p>
      </div>
    </div>
  );
};

export default ErrorPage; 
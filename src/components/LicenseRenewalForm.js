import React, { useState } from "react";
import { useAuth } from "./AuthContext"; // Import the context hook

function LicenseRenewalForm() {
  const [licenseKey, setLicenseKey] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  // Get the activation function and license status from AuthContext
  const { activateLicense, licenseStatus } = useAuth();

  const handleSubmit = (e) => {
    e.preventDefault();
    setMessage(""); // Clear previous message
    setIsError(false);

    if (!licenseKey.trim()) {
      setMessage("Please enter a license key.");
      setIsError(true);
      return;
    }

    // Call the context function to activate/renew the license
    const result = activateLicense(licenseKey.trim());

    if (result.success) {
      setMessage("License Activated! You can now access the application.");
      setLicenseKey(""); // Clear the input field on success
    } else {
      setMessage(result.message || "Activation Failed. Check your key.");
      setIsError(true);
    }
  };

  return (
    <div
      style={{
        maxWidth: "400px",
        margin: "50px auto",
        padding: "20px",
        border: "1px solid #ccc",
        borderRadius: "8px",
        backgroundColor: "#f9f9f9",
      }}
    >
      <h2>License Activation</h2>
      <p style={{ color: "red", fontWeight: "bold" }}>
        Status: {licenseStatus}
      </p>
      <p>
        To continue, please enter the encrypted yearly license key provided by
        the vendor.
      </p>

      <form
        onSubmit={handleSubmit}
        style={{ display: "flex", flexDirection: "column", gap: "15px" }}
      >
        <label>
          License Key:
          <input
            type="text"
            value={licenseKey}
            onChange={(e) => setLicenseKey(e.target.value)}
            required
            style={{ width: "93%", padding: "10px", marginTop: "5px" }}
          />
        </label>

        <button
          type="submit"
          style={{
            padding: "10px",
            backgroundColor: "#4CAF50",
            color: "white",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
          }}
        >
          Activate / Renew License
        </button>
      </form>

      {message && (
        <p
          style={{
            color: isError ? "darkred" : "darkgreen",
            fontWeight: "bold",
            marginTop: "15px",
            backgroundColor: isError ? "#fdd" : "#dfd",
            padding: "10px",
            borderRadius: "4px",
          }}
        >
          {message}
        </p>
      )}
    </div>
  );
}

export default LicenseRenewalForm;

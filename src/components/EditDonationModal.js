import React, { useState, useEffect } from "react";

// Simple Modal/Form for editing a single record
function EditDonationModal({ donation, onSave, onClose }) {
  const [donorName, setDonorName] = useState(donation.donorName);
  const [contactNumber, setContactNumber] = useState(donation.contactNumber);
  const [donatedTo, setDonatedTo] = useState(donation.donatedTo);
  const [amount, setAmount] = useState(donation.amount);

  // Reset state if the donation object changes (e.g., editing a different record)
  useEffect(() => {
    setDonorName(donation.donorName);
    setContactNumber(donation.contactNumber);
    setDonatedTo(donation.donatedTo);
    setAmount(donation.amount);
  }, [donation]);

  const handleSubmit = (e) => {
    e.preventDefault();

    const newAmount = parseFloat(amount);
    if (
      !donorName ||
      !contactNumber ||
      isNaN(newAmount) ||
      !donatedTo ||
      newAmount <= 0
    ) {
      alert("Please ensure all fields are valid.");
      return;
    }

    const updatedDonation = {
      ...donation,
      donorName: donorName.trim(),
      contactNumber: contactNumber.trim(),
      donatedTo: donatedTo.trim(),
      amount: newAmount,
      // We usually don't update the date/time of the initial donation
    };

    onSave(updatedDonation);
    onClose();
  };

  // Basic inline modal styling for demonstration
  const modalStyle = {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.5)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  };
  const contentStyle = {
    backgroundColor: "white",
    padding: "20px",
    borderRadius: "8px",
    width: "400px",
    boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
  };

  return (
    <div style={modalStyle}>
      <div style={contentStyle}>
        <h3>Edit Donation Record (ID: {donation.id})</h3>
        <form onSubmit={handleSubmit}>
          <label>
            Donor Name:
            <input
              type="text"
              value={donorName}
              onChange={(e) => setDonorName(e.target.value)}
              required
            />
          </label>
          <label>
            Contact Number:
            <input
              type="tel"
              value={contactNumber}
              onChange={(e) => setContactNumber(e.target.value)}
              required
            />
          </label>
          <label>
            Donated To:
            <input
              type="text"
              value={donatedTo}
              onChange={(e) => setDonatedTo(e.target.value)}
              required
            />
          </label>
          <label>
            Amount ($):
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              min="1"
              step="0.01"
              required
            />
          </label>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: "15px",
            }}
          >
            <button
              type="button"
              onClick={onClose}
              style={{ backgroundColor: "#ccc" }}
            >
              Cancel
            </button>
            <button
              type="submit"
              style={{ backgroundColor: "green", color: "white" }}
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditDonationModal;

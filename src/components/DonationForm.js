// import React, { useState } from "react";
// import "../Styles/DonationForm.css";

// function DonationForm({ onAddDonation }) {
//   const [donorName, setDonorName] = useState("");
//   const [contactNumber, setContactNumber] = useState("");
//   const [amount, setAmount] = useState("");

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     if (
//       !donorName ||
//       !contactNumber ||
//       !amount ||
//       isNaN(amount) ||
//       parseFloat(amount) <= 0
//     ) {
//       alert("Please enter a valid name, contact number, and amount.");
//       return;
//     }

//     onAddDonation(donorName, contactNumber, amount);

//     // Reset form fields
//     setDonorName("");
//     setContactNumber("");
//     setAmount("");
//   };

//   return (
//     <form onSubmit={handleSubmit} className="donation-form">
//       <h3>New Donation</h3>
//       <label>
//         Donor Name:
//         <input
//           type="text"
//           value={donorName}
//           onChange={(e) => setDonorName(e.target.value)}
//           required
//         />
//       </label>
//       <label>
//         Contact Number:
//         <input
//           type="number"
//           maxLength={10}
//           value={contactNumber}
//           onChange={(e) => setContactNumber(e.target.value)}
//           placeholder="eg.. 024...."
//           required
//         />
//       </label>
//       <label>
//         Amount (¢):
//         <input
//           type="number"
//           value={amount}
//           onChange={(e) => setAmount(e.target.value)}
//           min="1"
//           step="0.01"
//           required
//         />
//       </label>
//       <button type="submit">Record Donation & Print Receipt</button>
//     </form>
//   );
// }

// export default DonationForm;

import React, { useState } from "react";
import "../Styles/DonationForm.css";
const MAX_ENTRIES_LIMIT = 10;

function DonationForm({ onAddDonation, currentEntriesCount }) {
  const [donorName, setDonorName] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [amount, setAmount] = useState(""); // 🆕 NEW HANDLER: Limits contact number to 10 characters
  // ➡️ NEW STATE: for the recipient
  const [donatedTo, setDonatedTo] = useState("");

  const handleContactChange = (e) => {
    const value = e.target.value; // Remove non-digit characters and limit length
    const filteredValue = value.replace(/[^0-9]/g, "");
    if (filteredValue.length <= 10) {
      setContactNumber(filteredValue);
    }
  }; // 🆕 NEW HANDLER: Limits amount to 15 characters (including decimal point)

  const handleAmountChange = (e) => {
    const value = e.target.value;
    if (value.length <= 15) {
      setAmount(value);
    }
  };

  const isMaxEntriesReached = currentEntriesCount >= MAX_ENTRIES_LIMIT;

  const handleSubmit = (e) => {
    e.preventDefault();

    if (isMaxEntriesReached) {
      alert(
        `Maximum limit of ${MAX_ENTRIES_LIMIT} donation entries reached. Please clear some entries before adding new ones.`
      );
      return;
    }
    if (
      !donorName ||
      !contactNumber ||
      !amount ||
      !donatedTo || // ➡️ NEW VALIDATION
      isNaN(amount) ||
      parseFloat(amount) <= 0
    ) {
      alert("Please enter a valid name, contact number, and amount.");
      return;
    }

    // ⚠️ Optional: Add final validation for number length on submit
    if (contactNumber.length !== 10) {
      alert("Contact number must be exactly 10 digits.");
      return;
    }

    onAddDonation(donorName, contactNumber, amount, donatedTo); // Reset form fields

    setDonorName("");
    setContactNumber("");
    setAmount("");
    setDonatedTo("");
  };

  return (
    <form onSubmit={handleSubmit} className="donation-form">
      <h3>New Donation</h3>{" "}
      <label>
        Donor Name:{" "}
        <input
          type="text"
          value={donorName}
          onChange={(e) => setDonorName(e.target.value)}
          required
        />{" "}
      </label>{" "}
      <label>
        Contact Number:{" "}
        <input
          type="tel" // ⬅️ FIX 1: Use 'tel' or 'text' instead of 'number'
          maxLength={15} // This now works for visual purposes
          value={contactNumber}
          onChange={handleContactChange} // ⬅️ FIX 2: Use custom handler
          pattern="\d{10}" // HTML5 validation for 10 digits
          placeholder="eg.. 024...."
          required
        />{" "}
      </label>{" "}
      <label>
        Donated To:{" "}
        <input
          type="text"
          value={donatedTo}
          onChange={(e) => setDonatedTo(e.target.value)}
          placeholder="e.g., Deceased Family Fund or Specific Person"
          required
        />
      </label>{" "}
      <label>
        Amount (¢):{" "}
        <input
          type="number"
          value={amount}
          onChange={handleAmountChange} // ⬅️ FIX 3: Use custom handler
          min="1"
          step="0.01"
          required
        />{" "}
      </label>
      <button type="submit" disabled={isMaxEntriesReached}>
        {isMaxEntriesReached
          ? `Maximum limit of ${MAX_ENTRIES_LIMIT} donation entries reached. Please clear some entries before adding new ones.`
          : "Record Donation & Print Receipt"}
      </button>{" "}
    </form>
  );
}

export default DonationForm;

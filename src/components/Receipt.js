import React from "react";
import "../Styles/Receipts.css"; // Shared print styles

function Receipt({ donation, funeralPersonName, funeralPersonPicture }) {
  if (!donation) return null;

  //const formattedDate = new Date(donation.date).toLocaleString();

  // Use toLocaleString to format both date and time nicely
  const formattedDateTime = new Date(donation.date).toLocaleString();

  // We can also extract just the time for a dedicated line if preferred
  //const formattedTime = new Date(donation.date).toLocaleTimeString();

  return (
    <div className="receipt-print">
      <header className="receipt-header">
        {funeralPersonPicture && (
          <img
            src={funeralPersonPicture}
            alt={`Picture of ${funeralPersonName}`}
            className="receipt-photo-small"
          />
        )}
        <h2>Official Donation Receipt</h2>
        <p>
          For the Funeral Service of <strong>{funeralPersonName}</strong>
        </p>
      </header>
      <section>
        <p>
          <strong>Receipt ID:</strong> {donation.id}
        </p>

        <p>
          <strong>Donor:</strong> {donation.donorName}
        </p>
        <p>
          <strong>Contact:</strong> {donation.contactNumber}
        </p>
        <p>
          <strong>Amount Received:</strong> ¢{donation.amount.toFixed(2)}
        </p>
        <p>
          <strong>Donated To:</strong> {donation.donatedTo}
        </p>
        <p>
          <strong>Date/Time Paid:</strong> {formattedDateTime}
        </p>
      </section>
      <footer>
        <p>
          The entire family of late <strong>{funeralPersonName}</strong>. Wishes
          to express their profound gratitude and appreciation for your kind
          sympathy and donations on our bereavement
          <p>Signature: _______________</p>
        </p>
        {/* <p>Signature: _______________</p> */}
      </footer>
    </div>
  );
}

export default Receipt;

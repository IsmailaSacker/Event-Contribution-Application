import React, { useState } from "react";
import "../Styles/DonationList.css";
import { useAuth } from "./AuthContext";
import EditDonationModal from "./EditDonationModal";

// Function to convert data to CSV format
const convertToCsv = (data) => {
  if (data.length === 0) return "";

  // Headers and data mapping
  const headers = [
    "ID",
    "Donor Name",
    "Contact Number",
    "Donated To",
    "Amount",
    "Date/Time",
  ];
  const rows = data.map((donation) =>
    [
      donation.id,
      `"${donation.donorName.replace(/"/g, '""')}"`,
      donation.contactNumber,
      `"${donation.donatedTo.replace(/"/g, '""')}"`,
      donation.amount.toFixed(2),
      new Date(donation.date).toLocaleString(),
    ].join(",")
  );

  return [headers.join(","), ...rows].join("\n");
};

const handleDownload = (donations) => {
  const csvData = convertToCsv(donations);

  const blob = new Blob([csvData], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");

  link.href = URL.createObjectURL(blob);
  link.setAttribute(
    "download",
    `Funeral_Donations_${new Date().toLocaleDateString()}.csv`
  );

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

function DonationList({ donations, onDelete, onEdit }) {
  const [editingDonation, setEditingDonation] = useState(null);
  const { isAdmin } = useAuth();
  if (donations.length === 0) {
    return <h3>No donations recorded yet.</h3>;
  }

  // State to manage the Edit Modal

  const handleEditClick = (donation) => {
    setEditingDonation(donation);
  };

  const handleCloseModal = () => {
    setEditingDonation(null);
  };

  return (
    <div>
      <div className="list-header-row">
        <h2>All Donations ({donations.length})</h2>
        {/* <button
          className="btn-download"
          onClick={() => handleDownload(donations)}
        >
          ⬇️ Download List (CSV)
        </button> */}

        {isAdmin && (
          <button
            className="btn-download"
            onClick={() => handleDownload(donations)}
          >
            ⬇️ Download List (CSV)
          </button>
        )}
      </div>

      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Donor Name</th>
            <th>Contact</th>
            <th>Donated To</th>
            <th>Amount (¢)</th>
            {isAdmin && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {donations.map((d) => (
            <tr key={d.id}>
              <td>{new Date(d.date).toLocaleDateString()}</td>
              <td>{d.donorName}</td>
              <td>{d.contactNumber}</td>
              <td>{d.donatedTo}</td>
              <td>{d.amount.toFixed(2)}</td>

              {isAdmin && (
                <td>
                  <button
                    className="edit"
                    onClick={() => handleEditClick(d)}
                    style={{ marginRight: "5px" }}
                  >
                    ✏️ Edit
                  </button>
                  <button
                    className="delete"
                    onClick={() => onDelete(d.id)}
                    style={{ backgroundColor: "red", color: "white" }}
                  >
                    🗑️ Delete
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Conditional Modal Rendering */}
      {editingDonation && (
        <EditDonationModal
          donation={editingDonation}
          onSave={onEdit}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
}

export default DonationList;

// import React, { useState, useEffect, useCallback, useRef } from "react";
// import DonationForm from "./DonationForm";
// import DonationList from "./DonationList";
// import Receipt from "./Receipt";
// import TotalReceipt from "./TotalReceipt";
// import jsPDF from "jspdf";
// import html2canvas from "html2canvas";
// import "../Styles/App.css";

// import { useAuth } from "./AuthContext"; // Import the Auth hook
// import LoginComponent from "./LoginComponent"; // New component
// import AdminPortal from "./AdminPortal"; // New component

// // Local Storage Keys
// const STORAGE_KEY = "funeralDonations";
// const NAME_STORAGE_KEY = "funeralPersonName";
// const PICTURE_STORAGE_KEY = "funeralPersonPicture";

// // Utility to initialize state from localStorage
// const getInitialState = (key, defaultValue) => {
//   const saved = localStorage.getItem(key);
//   try {
//     return saved ? JSON.parse(saved) : defaultValue;
//   } catch {
//     return defaultValue;
//   }
// };

// function App() {
//   const { isAuthenticated, isAdmin, currentUser, logout } = useAuth();
//   const [donations, setDonations] = useState(() =>
//     getInitialState(STORAGE_KEY, [])
//   );

//   // Function to delete a donation
//   const deleteDonation = useCallback((idToDelete) => {
//     if (
//       window.confirm(
//         "Are you sure you want to delete this donation record? This action cannot be undone."
//       )
//     ) {
//       setDonations((prevDonations) =>
//         prevDonations.filter((d) => d.id !== idToDelete)
//       );
//     }
//   }, []);

//   // Function to edit a donation
//   const editDonation = useCallback((updatedDonation) => {
//     setDonations((prevDonations) =>
//       prevDonations.map((d) =>
//         d.id === updatedDonation.id ? updatedDonation : d
//       )
//     );
//   }, []);

//   // NEW: Ref for the PDF content container
//   const totalReportRef = useRef(null);

//   // New state to control rendering of the report only for PDF capture
//   const [isCapturingPdf, setIsCapturingPdf] = useState(false);

//   const handleGeneratePdf = async () => {
//     if (donations.length === 0) return;

//     // 1. Set state to true to render the TotalReceipt component (to be captured)
//     setIsCapturingPdf(true);

//     // Wait for the next render cycle to ensure the report content is in the DOM
//     setTimeout(async () => {
//       const input = totalReportRef.current;

//       if (input) {
//         // 2. Capture the HTML content
//         const canvas = await html2canvas(input, { scale: 2, logging: false });
//         const imgData = canvas.toDataURL("image/png");

//         // 3. Create PDF
//         const pdf = new jsPDF("p", "mm", "a4");
//         const imgProps = pdf.getImageProperties(imgData);
//         const pdfWidth = pdf.internal.pageSize.getWidth();
//         const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

//         pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);

//         // 4. Save and Download
//         pdf.save(
//           `Donation_Report_${funeralPersonName.replace(
//             /\s/g,
//             "_"
//           )}_${new Date().toLocaleDateString()}.pdf`
//         );
//       }

//       // 5. Hide the report content immediately after capture/download
//       setIsCapturingPdf(false);
//     }, 50); // Small delay to ensure DOM update
//   };

//   const [funeralPersonName, setFuneralPersonName] = useState(() =>
//     getInitialState(NAME_STORAGE_KEY, "Enter the Deceased Name")
//   );
//   const [funeralPersonPicture, setFuneralPersonPicture] = useState(() =>
//     getInitialState(PICTURE_STORAGE_KEY, "")
//   );

//   // State for printing control
//   const [lastDonation, setLastDonation] = useState(null);
//   //const [isPrintingTotal, setIsPrintingTotal] = useState(false);

//   // --- Effects for Local Storage Persistence ---
//   useEffect(() => {
//     localStorage.setItem(STORAGE_KEY, JSON.stringify(donations));
//   }, [donations]);

//   useEffect(() => {
//     localStorage.setItem(NAME_STORAGE_KEY, JSON.stringify(funeralPersonName));
//   }, [funeralPersonName]);

//   useEffect(() => {
//     localStorage.setItem(
//       PICTURE_STORAGE_KEY,
//       JSON.stringify(funeralPersonPicture)
//     );
//   }, [funeralPersonPicture]);
//   // ---------------------------------------------

//   const totalDonationAmount = donations.reduce(
//     (sum, donation) => sum + donation.amount,
//     0
//   );

//   // Handler for image file selection, converts to Base64
//   const handleImageUpload = (event) => {
//     const file = event.target.files[0];
//     if (file) {
//       const reader = new FileReader();
//       reader.onloadend = () => setFuneralPersonPicture(reader.result);
//       reader.readAsDataURL(file);
//     }
//   };

//   // Handler for adding a new donation and triggering individual receipt print
//   const addDonation = useCallback((donorName, contactNumber, amount) => {
//     const newDonation = {
//       id: Date.now(),
//       donorName: donorName.trim(),
//       contactNumber: contactNumber.trim(),
//       amount: parseFloat(amount),
//       date: new Date().toISOString(),
//     };

//     setDonations((prevDonations) => [...prevDonations, newDonation]);

//     // Set for receipt and trigger print
//     setLastDonation(newDonation);
//     setTimeout(() => {
//       window.print();
//       setLastDonation(null); // Clear state after print to re-hide the receipt
//     }, 100);
//   }, []);

//   // Handler to clear all funeral data
//   const handleClearData = () => {
//     if (
//       window.confirm(
//         "Are you sure you want to clear ALL data (donations, deceased name, and photo) to start a new funeral record? This action cannot be undone."
//       )
//     ) {
//       // 1. Reset React States to initial defaults
//       setDonations([]);
//       setFuneralPersonName("The Deceased");
//       setFuneralPersonPicture("");

//       // 2. Clear Local Storage entries (optional, but good practice for immediate confirmation)
//       localStorage.removeItem(STORAGE_KEY);
//       localStorage.removeItem(NAME_STORAGE_KEY);
//       localStorage.removeItem(PICTURE_STORAGE_KEY);

//       alert(
//         "Data cleared successfully. You can now start recording donations for a new deceased person."
//       );
//     }
//   };

//   if (!isAuthenticated) {
//     return (
//       <div className="app-container">
//         <h1>🕯️ Funeral Donation Tracker Login</h1>
//         <LoginComponent />
//       </div>
//     );
//   }

//   return (
//     <div className="app-container">
//       <h1 className="app-title">
//         🕯️ Donations For the late
//         <input
//           type="text"
//           className="funeral-name-input"
//           disabled={!isAdmin}
//           value={funeralPersonName}
//           onChange={(e) => setFuneralPersonName(e.target.value)}
//           placeholder="Enter Deceased's Name"
//         />
//       </h1>
//       <div className="logIn">
//         <p>
//           Logged in as:
//           <br />
//           <strong>
//             {currentUser.username} ({currentUser.role})
//           </strong>
//         </p>
//         <button onClick={logout}>Logout</button>
//       </div>
//       {/* Picture Upload and Display */}
//       {isAdmin && (
//         <div className="deceased-photo-container">
//           {funeralPersonPicture ? (
//             <img
//               src={funeralPersonPicture}
//               alt={`Picture of ${funeralPersonName}`}
//               className="deceased-photo-img"
//             />
//           ) : (
//             <div className="deceased-photo-placeholder">No Photo</div>
//           )}
//           <label>
//             Upload Deceased's Photo:
//             <input type="file" accept="image/*" onChange={handleImageUpload} />
//           </label>
//           {funeralPersonPicture && (
//             <button
//               onClick={() => setFuneralPersonPicture("")}
//               className="photo-remove-btn"
//             >
//               Remove Photo
//             </button>
//           )}
//         </div>
//       )}
//       {isAdmin && <AdminPortal />} {/* Only Admins see the Admin portal */}
//       <p className="app-header-caption">
//         {/* *Name and photo are saved locally and appear on all receipts. */}
//       </p>
//       <hr />
//       {/* Components visible ONLY when printing is active */}
//       {lastDonation && (
//         <Receipt
//           donation={lastDonation}
//           funeralPersonName={funeralPersonName}
//           funeralPersonPicture={funeralPersonPicture}
//         />
//       )}
//       {/* =======================================================
//           Conditionally render TotalReceipt ONLY for PDF capture
//           ======================================================= */}
//       <div
//         ref={totalReportRef}
//         style={{
//           // New safer styling for off-screen rendering
//           position: "fixed",
//           top: isCapturingPdf ? "-9999px" : "auto",
//           left: isCapturingPdf ? "-9999px" : "auto",
//           zIndex: -1, // Ensure it's behind everything
//           opacity: isCapturingPdf ? 1 : 0, // Keep opacity at 1 during capture for reliability
//           pointerEvents: "none", // Prevent interaction
//         }}
//       >
//         {isCapturingPdf && (
//           <TotalReceipt
//             donations={donations}
//             totalAmount={totalDonationAmount}
//             funeralPersonName={funeralPersonName}
//             funeralPersonPicture={funeralPersonPicture}
//           />
//         )}
//       </div>
//       <hr />
//       {isAdmin && (
//         <section>
//           <h2 className="total-summary">
//             💰 Total Donations: ¢{totalDonationAmount.toFixed(2)}
//           </h2>
//           <button
//             onClick={handleGeneratePdf}
//             disabled={donations.length === 0}
//             className="print-total-btn"
//           >
//             🖨️ Print Total Report (PDF)
//           </button>
//         </section>
//       )}
//       <hr />
//       <DonationForm onAddDonation={addDonation} />
//       <hr />
//       <DonationList
//         donations={donations}
//         //isAdmin={isAdmin} // Explicitly pass isAdmin
//         onDelete={deleteDonation}
//         onEdit={editDonation}
//       />
//       {/* NEW: Clear Data Button */}
//       {isAdmin && (
//         <div className="clear-data-container">
//           <button onClick={handleClearData} className="clear-data-btn">
//             🗑️ Start New Funeral Collections (Clear All Data)
//           </button>
//         </div>
//       )}
//     </div>
//   );
// }

// export default App;

//============star=============

// import React, { useState, useEffect, useCallback, useRef } from "react";
// import DonationForm from "./DonationForm";
// import DonationList from "./DonationList";
// import Receipt from "./Receipt";
// import TotalReceipt from "./TotalReceipt";
// import jsPDF from "jspdf";
// import html2canvas from "html2canvas";
// import "../Styles/App.css";

// import { useAuth } from "./AuthContext"; // Import the Auth hook
// import LoginComponent from "./LoginComponent"; // New component
// import AdminPortal from "./AdminPortal"; // New component

// // Local Storage Keys
// const STORAGE_KEY = "funeralDonations";
// const NAME_STORAGE_KEY = "funeralPersonName";
// const PICTURE_STORAGE_KEY = "funeralPersonPicture";

// // Utility to initialize state from localStorage
// // IMPORTANT: This version ONLY parses JSON for objects/arrays (like 'donations')
// const getInitialState = (key, defaultValue) => {
//   const saved = localStorage.getItem(key);
//   if (!saved) {
//     return defaultValue;
//   } // Check if the key is for an array/object and attempt JSON parsing
//   if (key === STORAGE_KEY) {
//     try {
//       return JSON.parse(saved);
//     } catch {
//       return defaultValue;
//     }
//   } // Otherwise, return the saved string directly
//   return saved;
// };

// function App() {
//   const { isAuthenticated, isAdmin, currentUser, logout } = useAuth();
//   const [donations, setDonations] = useState(() =>
//     getInitialState(STORAGE_KEY, [])
//   );

//   // Function to delete a donation
//   const deleteDonation = useCallback((idToDelete) => {
//     if (
//       window.confirm(
//         "Are you sure you want to delete this donation record? This action cannot be undone."
//       )
//     ) {
//       setDonations((prevDonations) =>
//         prevDonations.filter((d) => d.id !== idToDelete)
//       );
//     }
//   }, []);

//   // Function to edit a donation
//   const editDonation = useCallback((updatedDonation) => {
//     setDonations((prevDonations) =>
//       prevDonations.map((d) =>
//         d.id === updatedDonation.id ? updatedDonation : d
//       )
//     );
//   }, []);

//   // NEW: Ref for the PDF content container
//   const totalReportRef = useRef(null);

//   // New state to control rendering of the report only for PDF capture
//   const [isCapturingPdf, setIsCapturingPdf] = useState(false);

//   const [funeralPersonName, setFuneralPersonName] = useState(() =>
//     getInitialState(NAME_STORAGE_KEY, "Enter the Deceased Name")
//   );
//   const [funeralPersonPicture, setFuneralPersonPicture] = useState(() =>
//     getInitialState(PICTURE_STORAGE_KEY, "")
//   );

//   // State for printing control
//   const [lastDonation, setLastDonation] = useState(null);
//   //const [isPrintingTotal, setIsPrintingTotal] = useState(false);

//   //===================

//   // Function to START the PDF process (just sets the state)
//   const handleGeneratePdf = () => {
//     if (donations.length === 0) return;
//     setIsCapturingPdf(true);
//   }; // --- EFFECTS --- // PDF Generation Logic (FIXED: Moved capture logic from unreliable setTimeout to useEffect)

//   // PDF Generation Logic (The fix is primarily in this useEffect)
//   useEffect(() => {
//     const generatePdfFromDom = async () => {
//       if (isCapturingPdf && totalReportRef.current) {
//         const input = totalReportRef.current;

//         // Wait for the next render cycle before starting capture
//         const timer = setTimeout(async () => {
//           // 1. Capture the HTML content
//           const canvas = await html2canvas(input, {
//             scale: 2,
//             logging: false,
//             useCORS: true,
//             // IMPORTANT: Scroll the canvas to top if it was captured from a scrolled state
//             windowHeight: input.scrollHeight,
//           });

//           const imgData = canvas.toDataURL("image/jpeg", 1.0); // Use JPEG for smaller file size

//           // 2. Setup PDF dimensions (A4 in mm)
//           const pdf = new jsPDF("p", "mm", "a4");
//           const pdfWidth = pdf.internal.pageSize.getWidth(); // 210 mm
//           const pdfHeight = pdf.internal.pageSize.getHeight(); // 297 mm

//           const imgProps = pdf.getImageProperties(imgData);
//           const imgHeight = (imgProps.height * pdfWidth) / imgProps.width; // Scaled image height

//           let heightLeft = imgHeight;
//           let position = 0;

//           // 3. Add pages dynamically
//           // Check if the image height is greater than one page
//           if (imgHeight > pdfHeight) {
//             while (heightLeft > 0) {
//               position = heightLeft - imgHeight;

//               pdf.addImage(imgData, "JPEG", 0, position, pdfWidth, imgHeight);
//               heightLeft -= pdfHeight;

//               // Only add a new page if there is content left
//               if (heightLeft > 0) {
//                 pdf.addPage();
//               }
//             }
//           } else {
//             // Content fits on a single page
//             pdf.addImage(imgData, "JPEG", 0, 0, pdfWidth, imgHeight);
//           }

//           // 4. Save and Download
//           pdf.save(
//             `Donation_Report_${funeralPersonName.replace(
//               /\s/g,
//               "_"
//             )}_${new Date().toLocaleDateString()}.pdf`
//           ); // 5. Hide the report content

//           setIsCapturingPdf(false);
//         }, 100);

//         return () => clearTimeout(timer);
//       }
//     };

//     if (isCapturingPdf) {
//       generatePdfFromDom();
//     }
//   }, [isCapturingPdf, funeralPersonName]);

//   //===================

//   // --- Effects for Local Storage Persistence ---
//   useEffect(() => {
//     localStorage.setItem(STORAGE_KEY, JSON.stringify(donations));
//   }, [donations]);

//   useEffect(() => {
//     localStorage.setItem(NAME_STORAGE_KEY, JSON.stringify(funeralPersonName));
//   }, [funeralPersonName]);

//   useEffect(() => {
//     localStorage.setItem(
//       PICTURE_STORAGE_KEY,
//       JSON.stringify(funeralPersonPicture)
//     );
//   }, [funeralPersonPicture]);
//   // ---------------------------------------------

//   const totalDonationAmount = donations.reduce(
//     (sum, donation) => sum + donation.amount,
//     0
//   );

//   // Handler for image file selection, converts to Base64
//   const handleImageUpload = (event) => {
//     const file = event.target.files[0];
//     if (file) {
//       const reader = new FileReader();
//       reader.onloadend = () => setFuneralPersonPicture(reader.result);
//       reader.readAsDataURL(file);
//     }
//   };

//   // Handler for adding a new donation and triggering individual receipt print
//   const addDonation = useCallback((donorName, contactNumber, amount) => {
//     const newDonation = {
//       id: Date.now(),
//       donorName: donorName.trim(),
//       contactNumber: contactNumber.trim(),
//       amount: parseFloat(amount),
//       date: new Date().toISOString(),
//     };

//     setDonations((prevDonations) => [...prevDonations, newDonation]);

//     // Set for receipt and trigger print
//     setLastDonation(newDonation);
//     setTimeout(() => {
//       window.print();
//       setLastDonation(null); // Clear state after print to re-hide the receipt
//     }, 100);
//   }, []);

//   // Handler to clear all funeral data
//   const handleClearData = () => {
//     if (
//       window.confirm(
//         "Are you sure you want to clear ALL data (donations, deceased name, and photo) to start a new funeral record? This action cannot be undone."
//       )
//     ) {
//       // 1. Reset React States to initial defaults
//       setDonations([]);
//       setFuneralPersonName("The Deceased");
//       setFuneralPersonPicture("");

//       // 2. Clear Local Storage entries (optional, but good practice for immediate confirmation)
//       localStorage.removeItem(STORAGE_KEY);
//       localStorage.removeItem(NAME_STORAGE_KEY);
//       localStorage.removeItem(PICTURE_STORAGE_KEY);

//       alert(
//         "Data cleared successfully. You can now start recording donations for a new deceased person."
//       );
//     }
//   };

//   if (!isAuthenticated) {
//     return (
//       <div className="app-container">
//         <h1>🕯️ Funeral Donation Tracker Login</h1>
//         <LoginComponent />
//       </div>
//     );
//   }

//   return (
//     <div className="app-container">
//       <h1 className="app-title">
//         🕯️ Donations For the late
//         <input
//           type="text"
//           className="funeral-name-input"
//           disabled={!isAdmin}
//           value={funeralPersonName}
//           onChange={(e) => setFuneralPersonName(e.target.value)}
//           placeholder="Enter Deceased's Name"
//         />
//       </h1>
//       <div className="logIn">
//         <p>
//           Logged in as:
//           <br />
//           <strong>
//             {currentUser.username} ({currentUser.role})
//           </strong>
//         </p>
//         <button onClick={logout}>Logout</button>
//       </div>
//       {/* Picture Upload and Display */}
//       {isAdmin && (
//         <div className="deceased-photo-container">
//           {funeralPersonPicture ? (
//             <img
//               src={funeralPersonPicture}
//               alt={`Picture of ${funeralPersonName}`}
//               className="deceased-photo-img"
//             />
//           ) : (
//             <div className="deceased-photo-placeholder">No Photo</div>
//           )}
//           <label>
//             Upload Deceased's Photo:
//             <input type="file" accept="image/*" onChange={handleImageUpload} />
//           </label>
//           {funeralPersonPicture && (
//             <button
//               onClick={() => setFuneralPersonPicture("")}
//               className="photo-remove-btn"
//             >
//               Remove Photo
//             </button>
//           )}
//         </div>
//       )}
//       {isAdmin && <AdminPortal />} {/* Only Admins see the Admin portal */}
//       <p className="app-header-caption">
//         {/* *Name and photo are saved locally and appear on all receipts. */}
//       </p>
//       <hr />
//       {/* Components visible ONLY when printing is active */}
//       {lastDonation && (
//         <Receipt
//           donation={lastDonation}
//           funeralPersonName={funeralPersonName}
//           funeralPersonPicture={funeralPersonPicture}
//         />
//       )}
//       {/* =======================================================
//           Conditionally render TotalReceipt ONLY for PDF capture
//           ======================================================= */}
//       <div
//         ref={totalReportRef}
//         style={{
//           // New safer styling for off-screen rendering
//           position: "fixed",
//           top: isCapturingPdf ? "-9999px" : "auto",
//           left: isCapturingPdf ? "-9999px" : "auto",
//           zIndex: -1, // Ensure it's behind everything
//           opacity: isCapturingPdf ? 1 : 0, // Keep opacity at 1 during capture for reliability
//           pointerEvents: "none", // Prevent interaction
//         }}
//       >
//         {isCapturingPdf && (
//           <TotalReceipt
//             donations={donations}
//             totalAmount={totalDonationAmount}
//             funeralPersonName={funeralPersonName}
//             funeralPersonPicture={funeralPersonPicture}
//           />
//         )}
//       </div>
//       <hr />
//       {isAdmin && (
//         <section>
//           <h2 className="total-summary">
//             💰 Total Donations: ¢{totalDonationAmount.toFixed(2)}
//           </h2>
//           <button
//             onClick={handleGeneratePdf}
//             disabled={donations.length === 0}
//             className="print-total-btn"
//           >
//             🖨️ Print Total Report (PDF)
//           </button>
//         </section>
//       )}
//       <hr />
//       <DonationForm onAddDonation={addDonation} />
//       <hr />
//       <DonationList
//         donations={donations}
//         //isAdmin={isAdmin} // Explicitly pass isAdmin
//         onDelete={deleteDonation}
//         onEdit={editDonation}
//       />
//       {/* NEW: Clear Data Button */}
//       {isAdmin && (
//         <div className="clear-data-container">
//           <button onClick={handleClearData} className="clear-data-btn">
//             🗑️ Start New Funeral Collections (Clear All Data)
//           </button>
//         </div>
//       )}
//     </div>
//   );
// }

// export default App;

//-=======Encryption keys===================

import React, { useState, useEffect, useCallback, useRef } from "react";
import DonationForm from "./DonationForm";
import DonationList from "./DonationList";
import Receipt from "./Receipt";
import TotalReceipt from "./TotalReceipt";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import "../Styles/App.css";
import CryptoJS from "crypto-js";
// ⬅️ Import the secret key
import { ENCRYPTION_SECRET_KEY } from "./config";

import { useAuth } from "./AuthContext"; // Import the Auth hook
import LoginComponent from "./LoginComponent"; // New component
import AdminPortal from "./AdminPortal"; // New component
//import LicenseRenewalForm from "./LicenseRenewalForm";
const MAX_ENTRIES_LIMIT = 10;

// Local Storage Keys
const STORAGE_KEY = "funeralDonations";
const NAME_STORAGE_KEY = "funeralPersonName";
const PICTURE_STORAGE_KEY = "funeralPersonPicture";

// Utility to initialize state from localStorage
//🆕 NEW UTILITY: Encrypts data before saving
const encryptData = (data) => {
  return CryptoJS.AES.encrypt(
    JSON.stringify(data),
    ENCRYPTION_SECRET_KEY
  ).toString();
};
// const encryptData = (data) => {
//   return CryptoJS.AES.encrypt(JSON.stringify(data)).toString();
// };

// 🆕 NEW UTILITY: Decrypts data after loading
const decryptData = (ciphertext) => {
  try {
    const bytes = CryptoJS.AES.decrypt(ciphertext, ENCRYPTION_SECRET_KEY); // If decryption fails (e.g., bad key, corrupted data), an error is thrown
    //const bytes = CryptoJS.AES.decrypt(ciphertext);
    const decryptedJson = bytes.toString(CryptoJS.enc.Utf8);
    return JSON.parse(decryptedJson);
  } catch (e) {
    console.error("Decryption failed. Returning default value.", e);
    return null;
  }
};

// IMPORTANT: This version ONLY parses JSON for objects/arrays (like 'donations')
const getInitialState = (key, defaultValue) => {
  const saved = localStorage.getItem(key);
  if (!saved) {
    return defaultValue;
  } // Check if the key is for an array/object and attempt JSON parsing

  // All data is now treated as encrypted ciphertext
  const decrypted = decryptData(saved); // If decryption failed, use the default value
  if (decrypted === null) {
    return defaultValue;
  } // Special handling for string states that might have been saved as simple strings previously. // Assuming string states (name, picture) are always simple strings *after* decryption.
  if (key === NAME_STORAGE_KEY || key === PICTURE_STORAGE_KEY) {
    // Decrypted result is the string itself
    return typeof decrypted === "string" ? decrypted : defaultValue;
  } // For the donations array
  return decrypted;
};

function App() {
  const { isAuthenticated, isAdmin, currentUser, logout } = useAuth();
  const [donations, setDonations] = useState(() =>
    getInitialState(STORAGE_KEY, [])
  );

  ///////////////ADDED/////////////////////////////
  //const { isLicensed, licenseStatus, activateLicense } = useAuth();
  ///////////////ENNSSEEE/////////////////////////////

  // Function to delete a donation
  const deleteDonation = useCallback((idToDelete) => {
    if (
      window.confirm(
        "Are you sure you want to delete this donation record? This action cannot be undone."
      )
    ) {
      setDonations((prevDonations) =>
        prevDonations.filter((d) => d.id !== idToDelete)
      );
    }
  }, []);

  // Function to edit a donation
  const editDonation = useCallback((updatedDonation) => {
    setDonations((prevDonations) =>
      prevDonations.map((d) =>
        d.id === updatedDonation.id ? updatedDonation : d
      )
    );
  }, []);

  // NEW: Ref for the PDF content container
  const totalReportRef = useRef(null);

  // New state to control rendering of the report only for PDF capture
  const [isCapturingPdf, setIsCapturingPdf] = useState(false);

  const [funeralPersonName, setFuneralPersonName] = useState(() =>
    getInitialState(NAME_STORAGE_KEY, "Enter the Deceased Name")
  );
  const [funeralPersonPicture, setFuneralPersonPicture] = useState(() =>
    getInitialState(PICTURE_STORAGE_KEY, "")
  );

  // State for printing control
  const [lastDonation, setLastDonation] = useState(null);
  //const [isPrintingTotal, setIsPrintingTotal] = useState(false);

  //===================

  // Function to START the PDF process (just sets the state)
  const handleGeneratePdf = () => {
    if (donations.length === 0) return;
    setIsCapturingPdf(true);
  }; // --- EFFECTS --- // PDF Generation Logic (FIXED: Moved capture logic from unreliable setTimeout to useEffect)

  // PDF Generation Logic (The fix is primarily in this useEffect)
  useEffect(() => {
    const generatePdfFromDom = async () => {
      if (isCapturingPdf && totalReportRef.current) {
        const input = totalReportRef.current;

        // Wait for the next render cycle before starting capture
        const timer = setTimeout(async () => {
          // 1. Capture the HTML content
          const canvas = await html2canvas(input, {
            scale: 2,
            logging: false,
            useCORS: true,
            // IMPORTANT: Scroll the canvas to top if it was captured from a scrolled state
            windowHeight: input.scrollHeight,
          });

          const imgData = canvas.toDataURL("image/jpeg", 1.0); // Use JPEG for smaller file size

          // 2. Setup PDF dimensions (A4 in mm)
          const pdf = new jsPDF("p", "mm", "a4");
          const pdfWidth = pdf.internal.pageSize.getWidth(); // 210 mm
          const pdfHeight = pdf.internal.pageSize.getHeight(); // 297 mm

          const imgProps = pdf.getImageProperties(imgData);
          const imgHeight = (imgProps.height * pdfWidth) / imgProps.width; // Scaled image height

          let heightLeft = imgHeight;
          let position = 0;

          // 3. Add pages dynamically
          // Check if the image height is greater than one page
          if (imgHeight > pdfHeight) {
            while (heightLeft > 0) {
              position = heightLeft - imgHeight;

              pdf.addImage(imgData, "JPEG", 0, position, pdfWidth, imgHeight);
              heightLeft -= pdfHeight;

              // Only add a new page if there is content left
              if (heightLeft > 0) {
                pdf.addPage();
              }
            }
          } else {
            // Content fits on a single page
            pdf.addImage(imgData, "JPEG", 0, 0, pdfWidth, imgHeight);
          }

          // 4. Save and Download
          pdf.save(
            `Donation_Report_${funeralPersonName.replace(
              /\s/g,
              "_"
            )}_${new Date().toLocaleDateString()}.pdf`
          ); // 5. Hide the report content

          setIsCapturingPdf(false);
        }, 100);

        return () => clearTimeout(timer);
      }
    };

    if (isCapturingPdf) {
      generatePdfFromDom();
    }
  }, [isCapturingPdf, funeralPersonName]);

  //===================

  useEffect(() => {
    // ⬅️ Use encryptData instead of JSON.stringify
    localStorage.setItem(STORAGE_KEY, encryptData(donations));
  }, [donations]);

  useEffect(() => {
    // ⬅️ Use encryptData for string data as well
    localStorage.setItem(NAME_STORAGE_KEY, encryptData(funeralPersonName));
  }, [funeralPersonName]);

  useEffect(() => {
    // ⬅️ Use encryptData for string data
    localStorage.setItem(
      PICTURE_STORAGE_KEY,
      encryptData(funeralPersonPicture)
    );
  }, [funeralPersonPicture]);
  // ---------------------------------------------

  const totalDonationAmount = donations.reduce(
    (sum, donation) => sum + donation.amount,
    0
  );

  // Handler for image file selection, converts to Base64
  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setFuneralPersonPicture(reader.result);
      reader.readAsDataURL(file);
    }
  };

  // Handler for adding a new donation and triggering individual receipt print
  const addDonation = useCallback(
    (donorName, contactNumber, amount, donatedTo) => {
      // Ensure all required fields are provided with fallbacks
      const newDonation = {
        id: Date.now(),
        donorName: donorName.trim(),
        contactNumber: contactNumber.trim(),
        amount: parseFloat(amount),
        donatedTo: donatedTo.trim(),
        date: new Date().toISOString(),
      };

      if (donations.length >= MAX_ENTRIES_LIMIT) {
        alert(
          `Maximum limit of ${MAX_ENTRIES_LIMIT} donation entries reached. Please clear some entries before adding new ones.`
        );
        return;
      }

      setDonations((prevDonations) => [...prevDonations, newDonation]);

      // Set for receipt and trigger print
      setLastDonation(newDonation);
      setTimeout(() => {
        window.print();
        setLastDonation(null); // Clear state after print to re-hide the receipt
      }, 100);
    },
    []
  );

  const currentEntriesCount = donations.length;

  // Handler to clear all funeral data
  const handleClearData = () => {
    if (
      window.confirm(
        "Are you sure you want to clear ALL data (donations, deceased name, and photo) to start a new funeral record? This action cannot be undone."
      )
    ) {
      // 1. Reset React States to initial defaults
      setDonations([]);
      setFuneralPersonName("The Deceased");
      setFuneralPersonPicture("");

      // 2. Clear Local Storage entries (optional, but good practice for immediate confirmation)
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(NAME_STORAGE_KEY);
      localStorage.removeItem(PICTURE_STORAGE_KEY);

      alert(
        "Data cleared successfully. You can now start recording donations for a new deceased person."
      );
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="app-container">
        <h1>🕯️ Funeral Donation Tracker Login</h1>
        <LoginComponent />
      </div>
    );
  }
  ///////////////ADDED/////////////////////////////

  // if (!isLicensed) {
  //   return (
  //     <div className="license-screen">
  //       <h2>{licenseStatus}</h2>
  //       <p>Please enter your renewal key to continue using the application.</p>
  //       {/* Render your key input/renewal form here */}
  //       <LicenseRenewalForm activateLicense={activateLicense} />
  //     </div>
  //   );
  // }
  ///////////////ENNSSEEE/////////////////////////////

  return (
    <div className="app-container">
      <h1 className="app-title">
        🕯️ Donations For the late
        <br />
        <input
          type="text"
          className="funeral-name-input"
          disabled={!isAdmin}
          value={funeralPersonName}
          onChange={(e) => setFuneralPersonName(e.target.value)}
          placeholder="Enter Deceased's Name"
        />
      </h1>
      <div className="logIn">
        <p>
          Logged in as:
          <br />
          <strong>
            {currentUser.username} ({currentUser.role})
          </strong>
        </p>
        <button className="logout" onClick={logout}>
          Logout
        </button>
      </div>
      {/* Picture Upload and Display */}
      <div className="deceased-photo-container">
        {funeralPersonPicture ? (
          <img
            src={funeralPersonPicture}
            alt="Deseased person portrait"
            className="deceased-photo-img"
          />
        ) : (
          <div className="deceased-photo-placeholder">No Photo</div>
        )}
        {isAdmin && (
          <label>
            Upload Deceased's Photo :
            <input
              className="upload"
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
            />
          </label>
        )}

        {funeralPersonPicture && isAdmin && (
          <button
            onClick={() => setFuneralPersonPicture("")}
            className="photo-remove-btn"
          >
            Remove Photo
          </button>
        )}
      </div>
      {isAdmin && <AdminPortal />} {/* Only Admins see the Admin portal */}
      <p className="app-header-caption">
        {/* *Name and photo are saved locally and appear on all receipts. */}
      </p>
      <hr />
      {/* Components visible ONLY when printing is active */}
      {lastDonation && (
        <Receipt
          donation={lastDonation}
          funeralPersonName={funeralPersonName}
          funeralPersonPicture={funeralPersonPicture}
        />
      )}
      {/* =======================================================
          Conditionally render TotalReceipt ONLY for PDF capture
          ======================================================= */}
      <div
        ref={totalReportRef}
        style={{
          // New safer styling for off-screen rendering
          position: "fixed",
          top: isCapturingPdf ? "-9999px" : "auto",
          left: isCapturingPdf ? "-9999px" : "auto",
          zIndex: -1, // Ensure it's behind everything
          opacity: isCapturingPdf ? 1 : 0, // Keep opacity at 1 during capture for reliability
          pointerEvents: "none", // Prevent interaction
        }}
      >
        {isCapturingPdf && (
          <TotalReceipt
            donations={donations}
            totalAmount={totalDonationAmount}
            funeralPersonName={funeralPersonName}
            funeralPersonPicture={funeralPersonPicture}
          />
        )}
      </div>
      <hr />
      {isAdmin && (
        <section>
          <h2 className="total-summary">
            💰 Total Donations: ¢{totalDonationAmount.toFixed(2)}
          </h2>
          <button
            onClick={handleGeneratePdf}
            disabled={donations.length === 0}
            className="print-total-btn"
          >
            🖨️ Print Total Report (PDF)
          </button>
        </section>
      )}
      <hr />
      <DonationForm
        onAddDonation={addDonation}
        currentEntriesCount={currentEntriesCount}
      />
      <hr />
      <DonationList
        donations={donations}
        //isAdmin={isAdmin} // Explicitly pass isAdmin
        onDelete={deleteDonation}
        onEdit={editDonation}
      />
      {/* NEW: Clear Data Button */}
      {isAdmin && (
        <div className="clear-data-container">
          <button onClick={handleClearData} className="clear-data-btn">
            🗑️ Start New Funeral Collections (Clear All Data)
          </button>
        </div>
      )}
    </div>
  );
}

export default App;

///--============End==============

import React, { useRef } from "react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import "../Styles/Receipts.css"; // Shared print styles

// This component is now responsible for generating and downloading the PDF.
// It will not be rendered normally, but used internally by the function.
// The data structure here is primarily for the content we want to convert.

function TotalReceipt({
  donations,
  totalAmount,
  funeralPersonName,
  funeralPersonPicture,
}) {
  // 1. Create a Ref to target the content area
  const reportRef = useRef(null);

  // 2. Function to generate and download the PDF
  const generatePdf = async () => {
    const input = reportRef.current;

    if (!input) {
      alert("Report content not found for PDF generation.");
      return;
    }

    // Use html2canvas to convert the HTML element to a canvas (image)
    const canvas = await html2canvas(input, { scale: 2 }); // Increase scale for better resolution
    const imgData = canvas.toDataURL("image/png");

    // Initialize jsPDF document (Portrait, millimeters, A4 size)
    const pdf = new jsPDF("p", "mm", "a4");
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

    // Add the image (report content) to the PDF
    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);

    // Download the file
    pdf.save(
      `Donation_Report_${funeralPersonName.replace(
        /\s/g,
        "_"
      )}_${new Date().toLocaleDateString()}.pdf`
    );
  };

  // To prevent rendering the report HTML directly to the screen (only used for PDF conversion),
  // we can return a button that triggers the PDF generation.
  // However, for the App.js to call this, we should expose the function or let App.js handle the button.

  // Let's modify App.js to hold the button and pass the PDF generation data to this function.
  // For now, TotalReceipt will just contain the HTML structure referenced by the PDF library.

  // Instead of exporting a component, let's export the function to hold the report's HTML structure
  // and let App.js handle the conditional display for PDF generation or printing.

  // Returning the report structure wrapped in the Ref
  return (
    <div
      ref={reportRef}
      className="total-receipt-pdf-content"
      style={{ padding: "20mm", width: "210mm" }}
    >
      <header style={{ textAlign: "center" }}>
        {funeralPersonPicture && (
          <img
            src={funeralPersonPicture}
            alt={`Picture of ${funeralPersonName}`}
            style={{
              width: "100px",
              height: "100px",
              borderRadius: "50%",
              objectFit: "cover",
              marginBottom: "10px",
              border: "1px solid #eee",
            }}
          />
        )}
        <h1>Funeral Donation Report Summary</h1>
        <h2>For the Funeral of {funeralPersonName}</h2>
        <p>Generated on: {new Date().toLocaleString()}</p>
        <hr />
      </header>

      <section>
        <h2>Total Summary</h2>
        <p>
          Total Number of Donors: <strong>{donations.length}</strong>
        </p>
        <p>
          Cumulative Donation Total:
          <strong style={{ fontSize: "1.5em", marginLeft: "10px" }}>
            ¢{totalAmount.toFixed(2)}
          </strong>
        </p>
      </section>

      <hr />

      <section>
        <h2>Detailed Donor List</h2>
        <table>
          {/* Ensure your table structure uses simple HTML elements for reliable conversion */}
          <thead>
            <tr>
              <th>Date</th>
              <th>Donor</th>
              <th>Contact</th>
              <th>Donated To</th>
              <th>Amount (¢)</th>
              <th>Time paid</th>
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
                <td>{new Date(d.date).toLocaleTimeString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <footer>
        {/* <p style={{ marginTop: "20px" }}>Report end. Thank you.</p> */}
        <p>
          Report end. This report summarizes all {donations.length} recorded
          donations.
        </p>
      </footer>
    </div>
  );
}

// We will export the component itself and handle the PDF logic in App.js or a custom hook
export default TotalReceipt;

// We will create the PDF generation logic in a separate place or pass the component ref.

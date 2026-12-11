export function calculateDuration(dep, arr) {
  const d1 = new Date(`1970-01-01 ${dep}`);
  const d2 = new Date(`1970-01-01 ${arr}`);

  const diff = d2 - d1;
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const mins = Math.floor((diff / (1000 * 60)) % 60);

  return `${hours}h ${mins}m`;
}
const seats = Array.from({ length: 40 }, (_, i) => ({
  number: i + 1,
  booked: [5, 12, 13].includes(i + 1)
}));




// import jsPDF from "jspdf";

// function downloadTicket(b) {
//   const pdf = new jsPDF();

//   pdf.text("Railway Ticket", 20, 20);
//   pdf.text(`PNR: ${b.pnr}`, 20, 30);
//   pdf.text(`Route: ${b.from} → ${b.to}`, 20, 40);
//   pdf.text(`Date: ${b.date}`, 20, 50);
//   pdf.text(`Time: ${b.departureTime} → ${b.arrivalTime}`, 20, 60);
//   pdf.text(`Coach: ${b.coach}`, 20, 70);
//   pdf.text(`Seat: ${b.seats.join(", ")}`, 20, 80);
//   pdf.text(`Fare: ₹${b.fare}`, 20, 90);

//   pdf.save(`Ticket_${b.pnr}.pdf`);
// }
// jsx
{/* <button onClick={() => downloadTicket(b)}>
  Download Ticket
</button> */}

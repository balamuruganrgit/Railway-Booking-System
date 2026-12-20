import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import QRCode from "react-qr-code";
import axios from "axios";

function QrPayment() {
  const navigate = useNavigate();
  const { state } = useLocation();

  const { bookingId, amount } = state;
  const [seconds, setSeconds] = useState(120);

  useEffect(() => {
    if (seconds === 0) {
      alert("Payment timeout. Please try again.");
      navigate("/payment");
      return;
    }

    const timer = setInterval(() => {
      setSeconds((s) => s - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [seconds, navigate]);

  const paymentDone = async () => {
    await axios.post("https://gracious-happiness-production-b1628b13.up.railway.app/api/payments/update", {
      bookingId,
      paymentMode: "UPI",
      status: "SUCCESS"
    });

    alert("Payment Successful ✅");
    navigate("/home");
  };

  return (
    <div style={{ textAlign: "center" }}>
      <h2>Scan QR Code</h2>

      <QRCode
        value={`upi://pay?pa=college@upi&pn=RailwayBooking&am=${amount}`}
        size={200}
      />

      <p>Amount: ₹{amount}</p>

      <p style={{ color: "red" }}>
        Time Left: {Math.floor(seconds / 60)}:
        {(seconds % 60).toString().padStart(2, "0")}
      </p>

      <button onClick={paymentDone}>
        Payment Done
      </button>

      <br /><br />

      <button onClick={() => navigate("/payment")}>
        Cancel
      </button>
    </div>
  );
}

export default QrPayment;

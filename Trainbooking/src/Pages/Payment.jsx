import { useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";

function Payment() {
  const navigate = useNavigate();
  const { state } = useLocation();
  
  const [bookingId, setBookingId] = useState(null);
  const [totalFare, setTotalFare] = useState(0);
  const [isValid, setIsValid] = useState(false);
  const [paymentMode, setPaymentMode] = useState("QR");
  const [refundAccepted, setRefundAccepted] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [timeLeft, setTimeLeft] = useState(120);

  useEffect(() => {
  console.log("💳 GOT THIS DATA:", state);
  
  // ✅ Handle NEW bookingData format OR old bookingId format
  if (state?.bookingData) {
    // NEW FORMAT: bookingData object
    const bookingData = state.bookingData;
    setTotalFare(bookingData.totalFare || 0);
    setIsValid(true);  // ✅ Force valid
    console.log("✅ NEW BOOKING:", bookingData);
  } else if (state?.bookingId && state?.totalFare) {
    // OLD FORMAT: bookingId + totalFare
    setBookingId(state.bookingId);
    setTotalFare(state.totalFare);
    setIsValid(true);
    console.log("✅ OLD BOOKING:", state.bookingId);
  } else {
    console.log("❌ NO DATA - Check localStorage");
    navigate("/home");
  }
}, [state, navigate]);

   

  useEffect(() => {
    if (!showQR || timeLeft === 0) return;
    const timer = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [showQR, timeLeft]);
  
  if (!isValid || totalFare === 0) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center p-3"
        style={{
          backgroundImage: "url('/train-bg.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat"
        }}
      >
        <div className="text-center text-white">
          <div className="spinner-border text-light" style={{width: '3rem', height: '3rem'}}></div>
          <p className="mt-3 fs-5">Loading Payment...</p>
        </div>
      </div>
    );
  }

  const handlePayClick = () => {
    if (!refundAccepted) {
      alert("Accept refund policy first");
      return;
    }
    if (paymentMode === "QR") {
      setShowQR(true);
    } else {
      confirmPayment();
    }
  };

 const confirmPayment = async () => {
  try {
    // ✅ Get booking data from state OR localStorage
    const bookingData = state?.bookingData || 
                       JSON.parse(localStorage.getItem("tempBooking") || "{}");
    
    const paymentData = {
      paymentMode,
      amount: totalFare,
      bookingData  // Send complete data to backend
    };
    
    console.log("🚀 PAYMENT DATA:", paymentData);
    
    const response = await axios.post(
      "https://gracious-happiness-production-b1628b13.up.railway.app/api/payments/confirm-payment",
      paymentData
    );
    
    localStorage.removeItem("tempBooking");
    alert("✅ PNR: " + response.data.pnr);
    navigate("/home");
  } catch (error) {
    alert("❌ " + (error.response?.data || error.message));
  }
};



  return (
    <div 
      className="min-vh-100 d-flex align-items-center p-4"
      style={{
        backgroundImage: "url('/train-bg.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        backgroundAttachment: "fixed"
      }}
    >
      <div className="container">
        <div className="row justify-content-center">
          {/* ✅ 50% MIDDLE CARD WITH DARK BORDER */}
          <div className="col-lg-6 col-md-8 col-sm-10 mx-auto">
            <div 
              className="card border-4 border-dark-subtle shadow-xl h-100 rounded-4"
              style={{backdropFilter: 'blur(15px'}}
            >
              {/* Header */}
              <div className="card-header bg-primary text-white p-4 border-0">
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <h3 className="mb-0 fw-bold"> Complete Payment</h3>
                  
                </div>
                <h2 className=" fw-bold mb-0">₹{totalFare.toLocaleString()}</h2>
              </div>

              <div className="card-body p-4">
                {!showQR ? (
                  <>
                    {/* Payment Methods - DARK RADIO */}
                    <h5 className="fw-bold mb-4 pb-2 border-bottom border-dark">Select Payment Method</h5>
                    
                    {["QR", "UPI", "CARD", "NETBANKING"].map((mode) => (
                      <div 
                        key={mode}
                        className={`mb-3 p-4 rounded-4 shadow-sm transition-all ${
                          paymentMode === mode 
                            ? 'border-primary bg-primary-subtle border-3 shadow-lg' 
                            : 'border-dark bg-dark-subtle border-2'
                        }`}
                        onClick={() => setPaymentMode(mode)}
                        style={{cursor: 'pointer'}}
                      >
                        <div className="form-check">
                          <input
                            className="form-check-input mt-0 border-dark shadow-none"
                            type="radio"
                            name="paymentMode"
                            id={`payment-${mode}`}
                            checked={paymentMode === mode}
                            onChange={() => setPaymentMode(mode)}
                            style={{
                              width: '1.4em',
                              height: '1.4em',
                              accentColor: '#374151',  // ✅ MEDIUM DARK
                              border: '2px solid #4B5563',  // ✅ DARK BORDER
                              backgroundColor: '#6B7280'  // ✅ DARK BACKGROUND
                            }}
                          />
                          <label 
                            className="form-check-label fw-semibold ps-3 mb-0 ms-1" 
                            htmlFor={`payment-${mode}`}
                          >
                            <span className="me-3 fs-5">
                              {mode === 'QR' && '📱'}
                              {mode === 'UPI' && '💳'}
                              {mode === 'CARD' && '💳'}
                              {mode === 'NETBANKING' && '🏦'}
                            </span>
                            <span className="fs-5">{mode}</span>
                          </label>
                        </div>
                      </div>
                    ))}

                    {/* Refund Policy */}
                    <div className="form-check mb-4 p-3 bg-light rounded-3 border">
                      <input
                        className="form-check-input border-dark"
                        type="checkbox"
                        id="refundPolicy"
                        checked={refundAccepted}
                        onChange={(e) => setRefundAccepted(e.target.checked)}
                        style={{accentColor: '#374151'}}
                      />
                      <label className="form-check-label small" htmlFor="refundPolicy">
                         I agree to the refund & cancellation policy
                      </label>
                    </div>

                    {/* Buttons */}
                    <div className="d-grid gap-3">
                      <button 
                        className={`btn btn-lg fw-bold py-3 shadow-lg ${
                          refundAccepted 
                            ? 'btn-success' 
                            : 'btn-secondary'
                        }`}
                        onClick={handlePayClick}
                        disabled={!refundAccepted}
                      >
                        {paymentMode === "QR" ? "📱 Scan QR Code" : `Pay ₹${totalFare.toLocaleString()}`}
                      </button>
                      
                      <button 
                        className="btn btn-outline-dark border-3 fw-semibold py-3"
                        onClick={() => navigate("/home")}
                      >
                        ❌ Cancel Booking
                      </button>
                    </div>
                  </>
                ) : (
                  /* QR Payment Section */
                  <div className="text-center">
                    <h4 className="mb-4 text-primary fw-bold">Scan QR to Pay</h4>
                    
                    <div className="mb-4 p-4 bg-light rounded-4 shadow-lg border">
                      <img
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=UPI://pay?pa=merchant@paytm&am=${totalFare}&cu=INR`}
                        alt="Payment QR Code"
                        className="img-fluid rounded-3 shadow-sm"
                        style={{maxWidth: '240px'}}
                      />
                      <div className="mt-3 p-2 bg-white rounded-3 shadow-sm">
                        <small className="text-muted">₹{totalFare.toLocaleString()}</small>
                      </div>
                    </div>

                    <div className="mb-4">
                      <div className="d-flex align-items-center justify-content-center">
                        <div className="spinner-border spinner-border-sm text-primary me-2" role="status"></div>
                        <span className="h5 fw-bold text-primary">
                          Time: <span className="timer">{timeLeft}s</span>
                        </span>
                      </div>
                    </div>

                    <div className="d-grid gap-3">
                      <button 
                        className="btn btn-success btn-lg fw-bold py-3 shadow-lg"
                        onClick={confirmPayment}
                      >
                        ✅ Payment Completed
                      </button>
                      <button 
                        className="btn btn-outline-danger fw-semibold py-3"
                        onClick={() => {
                          setShowQR(false);
                          setTimeLeft(120);
                        }}
                      >
                        Cancel QR
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Payment;

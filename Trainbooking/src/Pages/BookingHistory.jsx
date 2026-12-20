import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function BookingHistory() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  // ✅ 1. Load user ONCE
  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    console.log('User:', storedUser);
    setUser(storedUser);
  }, []);

  // ✅ 2. FIXED seat function - Per train unique seats
  const getSeatNumber = useCallback((trainName, coachType, index) => {
    const coachLimits = {
      'AC1': { limit: 12, prefix: 'A' },
      'AC2': { limit: 35, prefix: 'B' },
      'AC3': { limit: 48, prefix: 'C' },
      'GENERAL': { limit: 71, prefix: 'S' }
    };
    
    const coachInfo = coachLimits[coachType] || coachLimits['GENERAL'];
    
    // ✅ Train-based offset for unique seats per train
    const trainHash = trainName.split(' ').reduce((hash, word) => 
      hash + word.charCodeAt(0), 0
    ) % coachInfo.limit;
    
    const seatNum = ((index + trainHash) % coachInfo.limit) + 1;
    return `${coachInfo.prefix}${seatNum}`;
  }, []);

  // ✅ 3. Fetch bookings - CLEAN mapping
  useEffect(() => {
    if (user?.userId) {
      const userIdNum = parseInt(user.userId);
      console.log('🔥 Fetching for userId:', userIdNum);
      
      setLoading(true);
      axios.get(`https://gracious-happiness-production-b1628b13.up.railway.app/api/bookings/user/${userIdNum}`)
        .then(res => {
          console.log('🔥 Backend data:', res.data);
          
          const safeData = Array.isArray(res.data) ? res.data : [];
          
          const realBookings = safeData.map((booking, index) => {
            const passengerData = booking.passengers?.[0] || {};
            
            return {
              pnr: booking.pnr || 'N/A',
              journeyDate: booking.journeyDate || 'N/A',
              fare: booking.fare || 0,
              coachType: booking.coachType || 'GENERAL',
              
              // ✅ Backend DTO fields (direct mapping)
              trainName: booking.trainName || `Train ${index + 1}`,
              source: booking.source || 'Chennai Egmore',
              destination: booking.destination || 'Trichy',
              departureTime: booking.departureTime || '23:20',
              arrivalTime: booking.reachTime || '04:50',
              
              seatNumber: getSeatNumber(booking.trainName, booking.coachType, index),
              
              passengers: [{
                passengerName: passengerData.passengerName || 'Unknown',
                age: passengerData.age || 0,
                gender: passengerData.gender || 'MALE'
              }]
            };
          });
          
          console.log('✅ Processed bookings:', realBookings);
          setBookings(realBookings);
        })
        .catch(err => {
          console.error('❌ Error:', err);
          setBookings([]);
        })
        .finally(() => setLoading(false));
    }
  }, [user, getSeatNumber]);

  // ✅ 4. REAL Cancel booking
  const cancelBooking = async (pnr) => {
    if (window.confirm(`Cancel booking ${pnr}?`)) {
      try {
        await axios.delete(`https://gracious-happiness-production-b1628b13.up.railway.app/api/bookings/cancel/${pnr}`);
        alert(`✅ Booking ${pnr} cancelled successfully!`);
        // Refresh bookings
        window.location.reload();
      } catch (err) {
        alert(`❌ Cancel failed: ${err.response?.data || err.message}`);
      }
    }
  };

   if (loading) {
    return (
      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-md-6 text-center">
            <div className="spinner-border text-primary" style={{width: "3rem", height: "3rem"}}>
              <span className="visually-hidden">Loading...</span>
            </div>
            <h3 className="mt-3">Loading your bookings...</h3>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid py-5 bg-light min-vh-100">
      {/* Header */}
      <div className="row mb-5">
        <div className="col-12">
          <div className="d-flex align-items-center mb-4">
            <button 
              onClick={() => navigate(-1)}
              className="btn btn-outline-primary btn-lg me-4 rounded-circle px-3"
              style={{width: "50px", height: "50px"}}
            >
              ←
            </button>
            <h1 className="display-4 fw-bold text-primary mb-0">Booking History</h1>
          </div>
          <p className="lead text-muted">Manage your train bookings</p>
        </div>
      </div>

      {/* Bookings Grid */}
      <div className="row g-4">
        {bookings.map((booking) => (
          <div key={booking.pnr} className="col-xl-3 col-lg-6 col-md-6">
            <div className="card h-100 shadow-lg border-0 hover-shadow">
              {/* Train Header */}
              <div className="card-header bg-gradient-primary text-white p-4 rounded-top">
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <h3 className="h5 fw-bold mb-1">{booking.trainName}</h3>
                    <div className="d-flex flex-wrap gap-2">
                      <span className="badge bg-light text-dark fs-6 px-3 py-1">PNR: {booking.pnr}</span>
                      <span className="badge bg-success fs-6 px-3 py-1">₹{booking.fare}</span>
                    </div>
                  </div>
                  <span className="badge bg-success fs-6 px-3 py-2">Confirmed</span>
                </div>
              </div>

              <div className="card-body p-4">
                {/* Route */}
                <div className="p-3 bg-primary-subtle rounded-3 mb-3">
                  <div className="row align-items-center">
                    <div className="col-8">
                      <small className="text-muted text-uppercase fw-semibold d-block">Route</small>
                      <h6 className="mb-0 fw-bold">{booking.source} → {booking.destination}</h6>
                    </div>
                    <div className="col-4 text-end">
                      <h4 className="text-primary fw-bold mb-0">{booking.departureTime}</h4>
                      <small className="text-muted">Departure</small>
                    </div>
                  </div>
                </div>

                {/* Quick Stats */}
                <div className="row g-2 mb-4">
                  <div className="col-4">
                    <div className="text-center p-2 bg-purple bg-opacity-10 rounded-2">
                      <small className="text-muted d-block">Date</small>
                      <strong className="text-purple fs-6">{booking.journeyDate}</strong>
                    </div>
                  </div>
                  <div className="col-4">
                    <div className="text-center p-2 bg-warning bg-opacity-10 rounded-2">
                      <small className="text-muted d-block">Duration</small>
                      <strong className="text-warning fs-6">5h 30m</strong>
                    </div>
                  </div>
                  <div className="col-4">
                    <div className="text-center p-2 bg-danger bg-opacity-10 rounded-2">
                      <small className="text-muted d-block">Arrival</small>
                      <strong className="text-danger fs-6">{booking.arrivalTime}</strong>
                    </div>
                  </div>
                </div>

                {/* Coach */}
                <div className="mb-3">
                  <small className="text-muted text-uppercase fw-semibold d-block">Coach/Seat</small>
                  <h5 className="mb-0 fw-bold text-dark">{booking.coachType} / {booking.seatNumber}</h5>
                </div>

                {/* Passengers */}
                <hr />
                <small className="text-muted text-uppercase fw-semibold d-block mb-2">Passengers</small>
                <div className="d-flex flex-column gap-1">
                  {booking.passengers.map((p, i) => (
                    <small key={i} className="text-muted">
                      • {p.passengerName}, {p.age}yrs, {p.gender}
                    </small>
                  ))}
                </div>
              </div>

              {/* Cancel Button */}
              <div className="card-footer bg-transparent border-0 p-4 pt-0">
                <button
                  onClick={() => cancelBooking(booking.pnr)}
                  className="btn btn-danger w-100 btn-lg"
                >
                  <i className="bi bi-x-circle me-2"></i>Cancel Booking
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {bookings.length === 0 && (
        <div className="row justify-content-center mt-5">
          <div className="col-md-8 col-lg-6 text-center py-5">
            <div className="display-1 mb-4 opacity-25">🚂</div>
            <h2 className="display-5 fw-bold text-muted mb-3">No Bookings Yet</h2>
            <p className="lead text-muted mb-4">Your journey awaits. Book your first ticket!</p>
            <button className="btn btn-primary btn-lg">Find Trains</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default BookingHistory;
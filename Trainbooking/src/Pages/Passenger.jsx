import { useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect, useMemo } from "react";
import axios from "axios";

function Passenger() {
  const { state } = useLocation();
  const navigate = useNavigate();
  
  const train = state?.train;
  const journeyDate = state?.journeyDate;

  // 🔐 Guard
  useEffect(() => {
    if (!train || !journeyDate) {
      navigate("/", { replace: true });
    }
  }, [train, journeyDate, navigate]);

  if (!train || !journeyDate) return null;

  const availableCoaches = useMemo(
    () => train.coaches?.filter(c => c.availableSeats > 0) || [],
    [train.coaches]
  );

  if (availableCoaches.length === 0) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center">
        <div className="text-center p-5">
          <h3 className="text-white">No seats available</h3>
        </div>
      </div>
    );
  }

  const [coachType, setCoachType] = useState(availableCoaches[0].coachType);
  const [fare, setFare] = useState(availableCoaches[0].fare);

  const [passengers, setPassengers] = useState([
    { passengerName: "", age: "", gender: "" }
  ]);

  useEffect(() => {
    const coach = availableCoaches.find(c => c.coachType === coachType);
    setFare(coach?.fare || 0);
  }, [coachType, availableCoaches]);

  const addPassenger = () => {
    setPassengers(prev => [...prev, { passengerName: "", age: "", gender: "" }]);
  };

  const removePassenger = (index) => {
    setPassengers(prev => prev.filter((_, i) => i !== index));
  };

  const updatePassenger = (index, field, value) => {
    setPassengers(prev =>
      prev.map((p, i) => i === index ? { ...p, [field]: value } : p)
    );
  };

  const totalFare = fare * passengers.length;

const handleSubmit = async () => {
  try {
    // 1. Validate passengers
    for (let p of passengers) {
      if (!p.passengerName?.trim() || !p.age || !p.gender) {
        alert("Fill all passenger details");
        return;
      }
    }

    const user = JSON.parse(localStorage.getItem("user") || "{}");
    if (!user.userId) {
      alert("Please login first");
      navigate("/login");
      return;
    }

    // 2. PREPARE TEMP BOOKING DATA
    const tempBookingData = {
      trainId: train.trainId,
      userId: user.userId,
      coachType,
      journeyDate,
      passengers,
      totalFare,
      trainName: train.trainName,
      source: train.source,
      destination: train.destination
    };

    // 3. SAVE TO LOCALSTORAGE ONLY
    localStorage.setItem("tempBooking", JSON.stringify(tempBookingData));
    console.log("✅ TEMP BOOKING SAVED:", tempBookingData);

    // 4. GO TO PAYMENT
    navigate("/payment", { 
      state: { bookingData: tempBookingData } 
    });

  } catch (error) {
    console.error("💥 ERROR:", error);
    alert("Please try again");
  }
}; // ← ONLY ONE handleSubmit - NOTHING AFTER THIS!


  return (
    <div 
      className="min-vh-100 d-flex align-items-center p-3"
      style={{
        backgroundImage: "url('/trainpasse.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        backgroundAttachment: "fixed"
      }}
    >
      <div className="container">
        <div className="row justify-content-center">
          {/* 60% MIDDLE CONTENT */}
          
<div className="col-lg-6 col-md-8 col-sm-10">  {/* ✅ 50% MIDDLE */}

            <div className="card border-0 shadow-lg">
              <div className="card-body p-5">
                <div className="text-center mb-5">
                  <h1 className="h3 fw-bold mb-4"> Passenger Details</h1>
                  <div className="row text-center">
                    <div className="col-md-4">
                      <h6 className="text-muted">Train</h6>
                      <p className="fw-bold">{train.trainName}</p>
                    </div>
                    <div className="col-md-4">
                      <h6 className="text-muted">Route</h6>
                      <p className="fw-bold">{train.source} → {train.destination}</p>
                    </div>
                    <div className="col-md-4">
                      <h6 className="text-muted">Date</h6>
                      <p className="fw-bold">{journeyDate}</p>
                    </div>
                  </div>
                </div>

                {/* Coach Selection */}
                <div className="mb-4">
                  <label className="form-label fw-bold">Coach Type</label>
                  <select 
                    className="form-select form-select-lg"
                    value={coachType} 
                    onChange={e => setCoachType(e.target.value)}
                  >
                    {availableCoaches.map(c => (
                      <option key={c.coachId} value={c.coachType}>
                        {c.coachType.replace("_", " ")}
                      </option>
                    ))}
                  </select>
                  <div className="mt-2">
                    <span className="badge bg-success fs-6 px-3 py-2">
                      Fare per passenger: ₹{fare}
                    </span>
                  </div>
                </div>

                {/* Passengers Forms */}
                <div className="passenger-forms">
                  {passengers.map((p, i) => (
                    <div key={i} className="row g-3 mb-4 p-3 border rounded">
                      <div className="col-md-4">
                        <label className="form-label fw-semibold">Passenger {i+1} Name</label>
                        <input
                          className="form-control form-control-lg"
                          placeholder="Full Name"
                          value={p.passengerName}
                          onChange={e => updatePassenger(i, "passengerName", e.target.value)}
                        />
                      </div>
                      <div className="col-md-3">
                        <label className="form-label fw-semibold">Age</label>
                        <input
                          type="number"
                          className="form-control form-control-lg"
                          placeholder="Age"
                          value={p.age}
                          onChange={e => updatePassenger(i, "age", e.target.value)}
                          min="1"
                          max="120"
                        />
                      </div>
                      <div className="col-md-3">
                        <label className="form-label fw-semibold">Gender</label>
                        <select
                          className="form-select form-control-lg"
                          value={p.gender}
                          onChange={e => updatePassenger(i, "gender", e.target.value)}
                        >
                          <option value="">Select Gender</option>
                          <option value="MALE">Male</option>
                          <option value="FEMALE">Female</option>
                        </select>
                      </div>
                      {passengers.length > 1 && (
                        <div className="col-md-2 d-flex align-items-end">
                          <button 
                            className="btn btn-outline-danger w-100"
                            onClick={() => removePassenger(i)}
                          >
                            Remove
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Add Passenger */}
                <div className="text-center mb-4">
                  <button 
                    className="btn btn-outline-primary btn-lg px-4"
                    onClick={addPassenger}
                  >
                    + Add Passenger
                  </button>
                </div>

                {/* Total & Continue */}
                <div className="row">
                  <div className="col-6">
                    <h3 className="fw-bold text-success">
                      Total Fare: ₹{totalFare}
                    </h3>
                  </div>
                  <div className="col-6">
                    <button 
                      className="btn btn-primary btn-lg w-100 py-3 fw-bold"
                      onClick={handleSubmit}
                    >
                      Continue to Payment →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Passenger;

import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useSearchParams } from "react-router-dom";

function Booking() {
  const [trains, setTrains] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();
  const [params] = useSearchParams();

  const source = params.get("source");
  const destination = params.get("destination");
  const date = params.get("date");

  const formatDate = (d) =>
    new Date(d).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  useEffect(() => {
    if (!source || !destination || !date) {
      setLoading(false);
      return;
    }

    axios
      .get("https://gracious-happiness-production-b1628b13.up.railway.app/api/trains/search", {
        params: { source, destination, date },
      })
      .then((res) => {
        setTrains(Array.isArray(res.data) ? res.data : []);
      })
      .catch(() => setTrains([]))
      .finally(() => setLoading(false));
  }, [source, destination, date]);

  return (
    <div 
      className="min-vh-100 p-4"
      style={{
        backgroundImage: "url('/trainSeat.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        backgroundAttachment: "fixed"
      }}
    >
      <div className="container py-5">
        {/* Header */}
        <div className="row justify-content-center mb-5">
          <div className="col-12 text-center">
            <h1 className="h3 fw-bold text-white mb-2">
              🚂 Trains from {source} → {destination}
            </h1>
            <p className="text-white lead mb-0">Journey Date: {formatDate(date)}</p>
          </div>
        </div>

        {loading && (
          <div className="text-center">
            <p className="text-white h4">Loading trains...</p>
          </div>
        )}

        {!loading && trains.length === 0 && (
          <div className="text-center">
            <p className="text-white h4">No trains available</p>
          </div>
        )}

        {/* ONE BY ONE CARDS */}
        <div className="row justify-content-center g-4">
          {!loading &&
            trains.map((train) => {
              const availableCoaches = train.coaches?.filter((c) => c.availableSeats > 0) || [];

              return (
                <div key={train.trainId} className="col-lg-5 col-md-6 col-sm-8">
                  {/* SOLID WHITE CARD */}
                  <div className="card border-0 shadow-lg mb-4">
                    <div className="card-body p-4">
                      {/* Train Info */}
                      <h5 className="card-title fw-bold mb-3">
                        🚂 {train.trainName}
                      </h5>
                      <p className="mb-3">
                        <strong>Route:</strong> {train.source} → {train.destination}
                      </p>
                      <div className="row mb-4">
                        <div className="col-4">
                          <strong>Departure:</strong><br/>
                          {train.departureTime}
                        </div>
                        <div className="col-4">
                          <strong>Journey:</strong><br/>
                          {train.journeyTime}
                        </div>
                        <div className="col-4">
                          <strong>Arrival:</strong><br/>
                          {train.reachTime}
                        </div>
                      </div>

                      {/* ✅ GREEN HIGHLIGHT FOR AVAILABLE SEATS */}
                      <div className="mb-4">
                        <h6 className="fw-bold mb-3">Coach Availability</h6>
                        <div className="row g-2">
                          {train.coaches?.map((coach) => (
                            <div key={coach.coachId} className="col-6">
                              <div className="p-2 border rounded">
                                <div className="fw-semibold">
                                  {coach.coachType.replace("_", " ")}
                                </div>
                                <div className={
                                  coach.availableSeats > 0 
                                    ? "fw-bold text-success"  // ✅ GREEN HIGHLIGHT
                                    : "text-muted"
                                }>
                                  {coach.availableSeats > 0 
                                    ? `${coach.availableSeats} seats available` 
                                    : `Not available`
                                  }
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* FIXED Continue Button */}
                      <button
                        className="btn btn-primary w-100 fw-bold py-3"
                        disabled={availableCoaches.length === 0}
                        onClick={() =>
                          navigate("/passenger", {
                            state: { train, journeyDate: date },
                          })
                        }
                      >
                        Continue Booking
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}

export default Booking;

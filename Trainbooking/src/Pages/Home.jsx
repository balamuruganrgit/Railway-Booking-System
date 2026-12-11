import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Home() {
  const navigate = useNavigate();

  const today = new Date().toISOString().split("T")[0];
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [date, setDate] = useState(today);
  const [error, setError] = useState("");
  const [language, setLanguage] = useState("EN");

  const handleSearch = () => {
    setError("");

    const source = from.trim();
    const destination = to.trim();

    if (!source || !destination) {
      setError("Please enter From and To stations");
      return;
    }

    if (source.toLowerCase() === destination.toLowerCase()) {
      setError("From and To stations cannot be the same");
      return;
    }

    navigate(
      `/booking?source=${encodeURIComponent(source)}&destination=${encodeURIComponent(
        destination
      )}&date=${date}`
    );
  };

  const isDisabled = !from.trim() || !to.trim();

  return (
    <div 
      className="d-flex align-items-center min-vh-100 p-3 position-relative"
      style={{
        backgroundImage: "url('/train-home.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat"
      }}
    >
      {/* Right Corner - ONE LINE */}
      <div className="position-absolute top-0 end-0 p-3" style={{zIndex: 1050}}>
        <div className="d-flex align-items-center gap-2 bg-white shadow px-3 py-2 rounded border">
          <select
            className="form-select form-select-sm border-0 px-2 py-1"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            style={{width: '70px'}}
          >
            <option value="EN">EN</option>
            <option value="TA">தமிழ்</option>
            <option value="HI">हिंदी</option>
          </select>
          
          <button 
            className="btn btn-sm px-2 py-1 text-primary fw-semibold"
            style={{fontSize: '12px'}}
            onClick={() => navigate("/booking-history")}
          >
            📜 History
          </button>
          
          <button 
            className="btn btn-sm px-2 py-1 text-success fw-semibold"
            style={{fontSize: '12px'}}
            onClick={() => navigate("/profile")}
          >
            👤 Profile
          </button>
        </div>
      </div>

      {/* JUST RIGHT TRANSPARENT - 35% */}
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-6 col-md-8 col-sm-10">
            <div 
              className="shadow-lg border-0 p-5 rounded"
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.35)"  // ✅ 35% - Perfect!
              }}
            >
              <div className="text-center mb-5">
                <h1 className="h2 fw-bold text-dark mb-3">Welcome to Railway Reservation</h1>
                <p className="text-muted lead">Search Trains</p>
              </div>

              {error && <div className="alert alert-danger mb-4">{error}</div>}

              <div className="row g-3">
                <div className="col-md-4">
                  <input
                    className="form-control form-control-lg bg-white"
                    placeholder="From Station"
                    value={from}
                    onChange={(e) => setFrom(e.target.value)}
                  />
                </div>

                <div className="col-md-4">
                  <input
                    className="form-control form-control-lg bg-white"
                    placeholder="To Station"
                    value={to}
                    onChange={(e) => setTo(e.target.value)}
                  />
                </div>

                <div className="col-md-4">
                  <input
                    type="date"
                    className="form-control form-control-lg bg-white"
                    value={date}
                    min={today}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </div>
              </div>

              <button 
                className="btn btn-primary btn-lg w-100 mt-4 py-3"
                onClick={handleSearch} 
                disabled={isDisabled}
              >
                🔍 Search Trains
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;

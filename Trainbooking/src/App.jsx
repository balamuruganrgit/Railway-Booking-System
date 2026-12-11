import { Routes, Route, Router } from "react-router-dom";
import Profile from "./Pages/Profile.jsx";
import Login from "./Pages/Login.jsx";
import Register from "./Pages/Register.jsx";
import Home from "./Pages/Home.jsx";
import Booking from "./Pages/Booking.jsx";
import Passenger from "./Pages/Passenger.jsx";
import Payment from "./Pages/Payment.jsx";
import BookingHistory from "./Pages/BookingHistory.jsx";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/home" element={<Home />} />
      <Route path="/booking" element={<Booking />} />
      <Route path="/passenger" element={<Passenger />} />
      <Route path="/payment" element={<Payment />} />
      <Route path="/Booking-history" element={<BookingHistory />} />
      <Route path="/profile" element={<Profile />} />
    </Routes>
  );
}

export default App;

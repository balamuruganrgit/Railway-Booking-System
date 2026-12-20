import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import './Profile.css';

function Profile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    const userId = storedUser?.userId || 3;
    
    axios.get(`https://gracious-happiness-production-b1628b13.up.railway.app/api/users/${userId}`)
      .then(res => {
        setUser(res.data);
        setFormData({
          username: res.data.username,
          email: res.data.email,
          mobile: res.data.mobile
        });
      })
      .catch(err => {
        console.error("Profile load failed:", err);
        navigate("/login");
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  const handleEdit = () => setEditing(true);
  const handleCancel = () => setEditing(false);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    try {
      const userId = JSON.parse(localStorage.getItem("user"))?.userId;
      await axios.put(`https://gracious-happiness-production-b1628b13.up.railway.app/api/users/${userId}`, formData);
      setUser({ ...user, ...formData });
      setEditing(false);
      alert("✅ Profile updated!");
    } catch (err) {
      alert("❌ Update failed!");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  if (loading) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center">
        <div className="spinner-border text-primary" style={{width: '3rem', height: '3rem'}} />
        <p className="ms-3">Loading profile...</p>
      </div>
    );
  }

  if (!user) return null;

 return (
  <div 
    className="min-vh-100 p-5"
    style={{
      backgroundImage: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",  // Simple gradient
      // OR use your image: "url('/train-bg.jpg')"
    }}
  >
    <div className="container">
      <div className="row justify-content-center">
        <div className="col-lg-6 col-md-8">
          
          {/* Header */}
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h1 className="h2 fw-bold text-white">My Profile</h1>
            <button className="btn btn-danger" onClick={handleLogout}>
              Logout
            </button>
          </div>

          {/* WHITE CARD WITH SHADOW */}
          <div className="card shadow-lg border-0" style={{background: 'rgba(255,255,255,0.95)'}}>
            <div className="card-body p-5">
              
              {/* Profile Icon */}
              <div className="text-center mb-4">
                
                <h2 className="h4 fw-bold text-dark">{user.username}</h2>
              </div>

              {editing ? (
                <>
                  <div className="mb-4">
                    <label className="form-label fw-bold fs-6">Name</label>
                    <input name="username" value={formData.username} onChange={handleInputChange}
                           className="form-control form-control-lg"/>
                  </div>
                  <div className="mb-4">
                    <label className="form-label fw-bold fs-6">Email</label>
                    <input name="email" type="email" value={formData.email} onChange={handleInputChange}
                           className="form-control form-control-lg"/>
                  </div>
                  <div className="mb-4">
                    <label className="form-label fw-bold fs-6">Mobile</label>
                    <input name="mobile" value={formData.mobile} onChange={handleInputChange}
                           className="form-control form-control-lg"/>
                  </div>
                  <div className="d-grid gap-2">
                    <button className="btn btn-primary btn-lg" onClick={handleSave}>Save</button>
                    <button className="btn btn-outline-secondary btn-lg" onClick={handleCancel}>Cancel</button>
                  </div>
                </>
              ) : (
                <>
                  <div className="mb-4 p-4 border rounded bg-light">
                    <div className="row">
                      <div className="col-4"><strong>Name:</strong></div>
                      <div className="col-8">{user.username}</div>
                    </div>
                    <div className="row mt-2">
                      <div className="col-4"><strong>Email:</strong></div>
                      <div className="col-8">{user.email}</div>
                    </div>
                    <div className="row mt-2">
                      <div className="col-4"><strong>Mobile:</strong></div>
                      <div className="col-8">{user.mobile}</div>
                    </div>
                  </div>
                  <button className="btn btn-primary w-100 btn-lg" onClick={handleEdit}>
                    Edit Profile
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);




}

export default Profile;

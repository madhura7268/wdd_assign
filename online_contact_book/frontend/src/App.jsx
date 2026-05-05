import { BrowserRouter as Router, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Login from './components/Login';
import Register from './components/Register';
import ContactList from './components/ContactList';
import ContactForm from './components/ContactForm';
import { BookUser, LogOut } from 'lucide-react';

const Navbar = ({ token, setToken }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <h1><BookUser size={28} /> Contact Book</h1>
      <div className="nav-links">
        {token ? (
          <>
            <Link to="/" className="btn btn-outline">My Contacts</Link>
            <button onClick={handleLogout} className="btn btn-danger">
              <LogOut size={18} /> Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-outline">Login</Link>
            <Link to="/register" className="btn btn-primary">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
};

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));

  useEffect(() => {
    const handleStorageChange = () => {
      setToken(localStorage.getItem('token'));
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  return (
    <Router>
      <div className="app-container">
        <Navbar token={token} setToken={setToken} />
        <main className="main-content">
          <Routes>
            <Route path="/login" element={!token ? <Login setToken={setToken} /> : <Navigate to="/" />} />
            <Route path="/register" element={!token ? <Register /> : <Navigate to="/" />} />
            
            {/* Protected Routes */}
            <Route path="/" element={token ? <ContactList /> : <Navigate to="/login" />} />
            <Route path="/add" element={token ? <ContactForm /> : <Navigate to="/login" />} />
            <Route path="/edit/:id" element={token ? <ContactForm /> : <Navigate to="/login" />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;

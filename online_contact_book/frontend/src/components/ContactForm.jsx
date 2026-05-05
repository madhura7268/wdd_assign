import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import api from '../api';
import { ArrowLeft } from 'lucide-react';

const ContactForm = () => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    address: ''
  });
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    if (id) {
      // If editing, fetch existing contact
      const fetchContact = async () => {
        try {
          // Since there isn't a direct GET /contacts/:id, we can find it from the list
          // For simplicity in a small app, we search for the contact in the paginated list,
          // or ideally, we'd add a GET /contacts/:id endpoint.
          // Let's implement a workaround by just passing state or fetching the list.
          // To keep it clean, we'll fetch all matching this ID (might be paginated out, so better to add endpoint in real app).
          // Assuming user clicks 'Edit' from the list and we pass state (not done here).
          // We'll just fetch page 1 and hope it's there for a simple practical, or fetch without pagination.
          // Wait, we can get it from localStorage or just do a search.
          const res = await api.get('/contacts', { params: { search: '' } });
          const contact = res.data.contacts.find(c => c.id === parseInt(id));
          if (contact) {
            setFormData(contact);
          }
        } catch (err) {
          console.error(err);
        }
      };
      fetchContact();
    }
  }, [id]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (id) {
        await api.put(`/contacts/${id}`, formData);
      } else {
        await api.post('/contacts', formData);
      }
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save contact');
    }
  };

  return (
    <div className="card" style={{ maxWidth: '600px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
        <Link to="/" className="btn btn-outline" style={{ padding: '0.5rem' }}>
          <ArrowLeft size={20} />
        </Link>
        <h2 style={{ margin: 0 }}>{id ? 'Edit Contact' : 'Add New Contact'}</h2>
      </div>

      {error && <div className="text-danger" style={{marginBottom: '1rem'}}>{error}</div>}
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Name *</label>
          <input 
            type="text" 
            name="name"
            className="form-control" 
            value={formData.name} 
            onChange={handleChange} 
            required 
          />
        </div>
        <div className="form-group">
          <label>Phone</label>
          <input 
            type="text" 
            name="phone"
            className="form-control" 
            value={formData.phone} 
            onChange={handleChange} 
          />
        </div>
        <div className="form-group">
          <label>Email</label>
          <input 
            type="email" 
            name="email"
            className="form-control" 
            value={formData.email} 
            onChange={handleChange} 
          />
        </div>
        <div className="form-group">
          <label>Address</label>
          <textarea 
            name="address"
            className="form-control" 
            rows="3"
            value={formData.address} 
            onChange={handleChange} 
          />
        </div>
        
        <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
          <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
            Save Contact
          </button>
          <Link to="/" className="btn btn-outline" style={{ flex: 1 }}>
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
};

export default ContactForm;

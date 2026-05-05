import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import { 
  Search, Plus, Download, Upload, 
  Trash2, Edit, User, Phone, Mail, MapPin, 
  ChevronLeft, ChevronRight 
} from 'lucide-react';

const ContactList = () => {
  const [contacts, setContacts] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalContacts, setTotalContacts] = useState(0);
  const limit = 6;
  const navigate = useNavigate();

  const fetchContacts = async () => {
    try {
      const res = await api.get(`/contacts?page=${page}&limit=${limit}&search=${search}`);
      setContacts(res.data.contacts);
      setTotalPages(res.data.totalPages);
      setTotalContacts(res.data.totalContacts);
    } catch (err) {
      console.error('Failed to fetch contacts', err);
    }
  };

  useEffect(() => {
    // Debounce search slightly
    const delayDebounceFn = setTimeout(() => {
      fetchContacts();
    }, 300);
    return () => clearTimeout(delayDebounceFn);
  }, [search, page]);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this contact?')) {
      try {
        await api.delete(`/contacts/${id}`);
        fetchContacts();
      } catch (err) {
        alert('Failed to delete contact');
      }
    }
  };

  const handleExport = async () => {
    try {
      const response = await api.get('/contacts/export', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'contacts.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('Failed to export contacts');
    }
  };

  const handleImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      await api.post('/contacts/import', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      alert('Contacts imported successfully!');
      fetchContacts();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to import contacts');
    }
    // Reset file input
    e.target.value = null;
  };

  return (
    <div>
      <div className="list-header">
        <div className="search-bar">
          <div style={{ position: 'relative', flex: 1 }}>
            <Search style={{ position: 'absolute', left: '10px', top: '10px', color: 'var(--text-muted)' }} size={20} />
            <input 
              type="text" 
              className="form-control" 
              placeholder="Search contacts by name or email..." 
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              style={{ paddingLeft: '2.5rem' }}
            />
          </div>
        </div>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <div className="upload-btn-wrapper">
            <button className="btn btn-outline">
              <Upload size={18} /> Import CSV
            </button>
            <input type="file" accept=".csv" onChange={handleImport} />
          </div>
          <button className="btn btn-outline" onClick={handleExport}>
            <Download size={18} /> Export CSV
          </button>
          <Link to="/add" className="btn btn-primary">
            <Plus size={18} /> Add Contact
          </Link>
        </div>
      </div>

      <div style={{ marginBottom: '1rem', color: 'var(--text-muted)' }}>
        Total Contacts: {totalContacts}
      </div>

      {contacts.length === 0 ? (
        <div className="card text-center" style={{ padding: '3rem' }}>
          <User size={48} color="var(--border)" style={{ margin: '0 auto 1rem' }} />
          <h3>No contacts found</h3>
          <p className="text-muted mt-4">Add a new contact or try a different search term.</p>
        </div>
      ) : (
        <div className="contacts-grid">
          {contacts.map(contact => (
            <div key={contact.id} className="card contact-card">
              <div className="contact-header">
                <div className="contact-name">{contact.name}</div>
                <div className="contact-actions">
                  <button 
                    className="btn btn-outline" 
                    style={{ padding: '0.4rem' }}
                    onClick={() => navigate(`/edit/${contact.id}`)}
                    title="Edit"
                  >
                    <Edit size={16} />
                  </button>
                  <button 
                    className="btn btn-danger" 
                    style={{ padding: '0.4rem' }}
                    onClick={() => handleDelete(contact.id)}
                    title="Delete"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              <div className="contact-info">
                {contact.phone && (
                  <div className="info-item">
                    <Phone size={16} /> {contact.phone}
                  </div>
                )}
                {contact.email && (
                  <div className="info-item">
                    <Mail size={16} /> {contact.email}
                  </div>
                )}
                {contact.address && (
                  <div className="info-item" style={{ alignItems: 'flex-start' }}>
                    <MapPin size={16} style={{ marginTop: '2px' }} /> {contact.address}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="pagination">
          <button 
            className="btn btn-outline" 
            disabled={page === 1} 
            onClick={() => setPage(page - 1)}
          >
            <ChevronLeft size={18} /> Prev
          </button>
          <span>Page {page} of {totalPages}</span>
          <button 
            className="btn btn-outline" 
            disabled={page === totalPages} 
            onClick={() => setPage(page + 1)}
          >
            Next <ChevronRight size={18} />
          </button>
        </div>
      )}
    </div>
  );
};

export default ContactList;

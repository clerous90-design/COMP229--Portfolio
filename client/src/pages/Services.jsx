import React, { useState, useEffect } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const emptyForm = {
  title: '',
  description: '',
  category: '',
};

function Services({ auth }) {
  const isAdmin = auth?.user?.role === 'Admin';
  const token = auth?.token || localStorage.getItem('token');

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fetchServices = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/api/services`);
      if (!res.ok) throw new Error('Failed to load services.');
      const data = await res.json();
      setServices(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setError('');
    setShowForm(true);
  };

  const handleEdit = (service) => {
    setEditingId(service._id);
    setFormData({
      title: service.title || '',
      description: service.description || '',
      category: service.category || '',
    });
    setError('');
    setShowForm(true);
  };

  const handleCancel = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setShowForm(false);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const url = editingId
        ? `${API_BASE}/api/services/${editingId}`
        : `${API_BASE}/api/services`;
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        credentials: 'include',
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Could not save service.');
      }

      if (editingId) {
        setServices((prev) =>
          prev.map((item) => (item._id === editingId ? data : item))
        );
      } else {
        setServices((prev) => [...prev, data]);
      }

      handleCancel();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this service?')) return;
    setError('');

    try {
      const res = await fetch(`${API_BASE}/api/services/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        credentials: 'include',
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Could not delete service.');
      }

      setServices((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '10px 12px',
    borderRadius: '8px',
    border: '1px solid #9d89d6',
    backgroundColor: '#ffffff',
    color: '#24193d',
    boxSizing: 'border-box',
  };

  const buttonStyle = {
    backgroundColor: '#362e59',
    color: '#ffffff',
    padding: '8px 16px',
    borderRadius: '8px',
    border: 'none',
    fontWeight: 'bold',
    cursor: 'pointer',
  };

  return (
    <div className="page-content">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '12px',
        }}
      >
        <h2 style={{ margin: 0 }}>Services &amp; Skills</h2>
        {isAdmin && !showForm && (
          <button type="button" onClick={handleOpenAdd} style={buttonStyle}>
            + Add Service
          </button>
        )}
      </div>

      <p>Here is what I bring to development projects:</p>

      {error && (
        <p style={{ color: '#9e1b32', fontWeight: 'bold', marginBottom: '16px' }}>
          {error}
        </p>
      )}

      {/* Admin Create / Edit Form */}
      {isAdmin && showForm && (
        <form
          onSubmit={handleSubmit}
          style={{
            backgroundColor: '#f3effd',
            border: '1px solid #b8a8e6',
            borderRadius: '12px',
            padding: '20px',
            marginBottom: '24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
            maxWidth: '640px',
          }}
        >
          <h3 style={{ margin: 0, color: '#24193d' }}>
            {editingId ? 'Edit Service' : 'Add Service'}
          </h3>

          <div>
            <label
              style={{
                display: 'block',
                marginBottom: '6px',
                color: '#2d2247',
                fontWeight: 'bold',
              }}
            >
              Service Title *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g., Full-Stack Web Development"
              style={inputStyle}
              required
            />
          </div>

          <div>
            <label
              style={{
                display: 'block',
                marginBottom: '6px',
                color: '#2d2247',
                fontWeight: 'bold',
              }}
            >
              Category (optional)
            </label>
            <input
              type="text"
              name="category"
              value={formData.category}
              onChange={handleChange}
              placeholder="e.g., Web Apps, Databases"
              style={inputStyle}
            />
          </div>

          <div>
            <label
              style={{
                display: 'block',
                marginBottom: '6px',
                color: '#2d2247',
                fontWeight: 'bold',
              }}
            >
              Description *
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              placeholder="Describe what this service includes..."
              style={inputStyle}
              required
            />
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button type="submit" disabled={submitting} style={buttonStyle}>
              {submitting
                ? 'Saving...'
                : editingId
                ? 'Update Service'
                : 'Save Service'}
            </button>
            <button
              type="button"
              onClick={handleCancel}
              style={{
                ...buttonStyle,
                backgroundColor: '#ffffff',
                color: '#362e59',
                border: '1px solid #362e59',
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Original Hardcoded Services + Dynamic MongoDB Services */}
      <ul className="skills-list">
        <li>Front-End Web Development (React, Vite, JavaScript)</li>
        <li>Responsive Layout Design &amp; Component Architecture</li>
        <li>Version Control &amp; Collaborative Workflow (Git / GitHub)</li>

        {!loading &&
          services.map((service) => (
            <li key={service._id} style={{ marginTop: '8px' }}>
              <strong>{service.title}</strong>
              {service.category ? ` (${service.category})` : ''}
              {service.description ? ` — ${service.description}` : ''}

              {isAdmin && (
                <span
                  style={{
                    display: 'inline-flex',
                    gap: '8px',
                    marginLeft: '12px',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => handleEdit(service)}
                    style={{ ...buttonStyle, padding: '4px 10px', fontSize: '0.85rem' }}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(service._id)}
                    style={{
                      ...buttonStyle,
                      backgroundColor: '#8f243b',
                      padding: '4px 10px',
                      fontSize: '0.85rem',
                    }}
                  >
                    Delete
                  </button>
                </span>
              )}
            </li>
          ))}
      </ul>
    </div>
  );
}

export default Services;
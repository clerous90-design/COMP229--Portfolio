import React, { useState, useEffect } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const emptyForm = {
  title: '',
  issuer: '',
  dateIssued: '',
  credentialUrl: '',
  description: '',
};

function About({ auth }) {
  const isAdmin = auth?.user?.role === 'Admin';
  const token = auth?.token || localStorage.getItem('token');

  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fetchCertificates = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/api/certificates`);
      if (!res.ok) throw new Error('Failed to load certificates.');
      const data = await res.json();
      setCertificates(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCertificates();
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

  const handleEdit = (cert) => {
    setEditingId(cert._id);
    setFormData({
      title: cert.title || '',
      issuer: cert.issuer || '',
      dateIssued: cert.dateIssued || '',
      credentialUrl: cert.credentialUrl || '',
      description: cert.description || '',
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
        ? `${API_BASE}/api/certificates/${editingId}`
        : `${API_BASE}/api/certificates`;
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
        throw new Error(data.message || 'Could not save certificate.');
      }

      if (editingId) {
        setCertificates((prev) =>
          prev.map((item) => (item._id === editingId ? data : item))
        );
      } else {
        setCertificates((prev) => [data, ...prev]);
      }

      handleCancel();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this certificate?')) return;
    setError('');

    try {
      const res = await fetch(`${API_BASE}/api/certificates/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        credentials: 'include',
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Could not delete certificate.');
      }

      setCertificates((prev) => prev.filter((item) => item._id !== id));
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
    padding: '10px 18px',
    borderRadius: '8px',
    border: 'none',
    fontWeight: 'bold',
    cursor: 'pointer',
  };

  return (
    <div className="page-content">
      <h1>About Me</h1>

      <div
        className="about-container"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '30px',
          marginTop: '20px',
          flexWrap: 'wrap',
        }}
      >
        {/* Left Side: Headshot */}
        <div className="about-img-container">
          <img
            src="/IMG_20241005_121443.jpg"
            alt="Sarah Cleroux"
            style={{
              width: '220px',
              height: '220px',
              objectFit: 'cover',
              borderRadius: '50%',
            }}
          />
        </div>

        {/* Right Side: Text & Resume Button Grouped Together */}
        <div
          className="about-content-right"
          style={{
            flex: '1',
            minWidth: '280px',
            display: 'flex',
            flexDirection: 'column',
            gap: '15px',
          }}
        >
          <p style={{ color: '#2d2247', lineHeight: '1.6', margin: 0 }}>
            Hello! I&apos;m Sarah Cleroux, a Software Engineering Technology
            student passionate about building clean, responsive, and functional
            digital experiences.
          </p>
          <p style={{ color: '#2d2247', lineHeight: '1.6', margin: 0 }}>
            With a strong eye for detail and a drive for continuous learning, I
            love turning complex problems into elegant code solutions.
          </p>

          <div className="about-resume-section" style={{ marginTop: '10px' }}>
            <a
              href="/Portfolio_resume_2026.pdf"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-block',
                backgroundColor: '#362e59',
                color: '#ffffff',
                padding: '12px 24px',
                borderRadius: '8px',
                textDecoration: 'none',
                fontWeight: 'bold',
                textAlign: 'center',
                whiteSpace: 'nowrap',
              }}
            >
              View / Download My Resume (PDF)
            </a>
          </div>
        </div>
      </div>

      {/* Certificates & Credentials Section */}
      <div style={{ marginTop: '48px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
            marginBottom: '20px',
          }}
        >
          <h2 style={{ margin: 0, color: '#24193d' }}>
            Certificates &amp; Credentials
          </h2>
          {isAdmin && !showForm && (
            <button type="button" onClick={handleOpenAdd} style={buttonStyle}>
              + Add Certificate
            </button>
          )}
        </div>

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
              {editingId ? 'Edit Certificate' : 'Add Certificate'}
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
                Certificate Title *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g., AWS Cloud Practitioner"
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
                Issuing Organization *
              </label>
              <input
                type="text"
                name="issuer"
                value={formData.issuer}
                onChange={handleChange}
                placeholder="e.g., Amazon Web Services"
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
                Date Issued
              </label>
              <input
                type="text"
                name="dateIssued"
                value={formData.dateIssued}
                onChange={handleChange}
                placeholder="e.g., December 2026"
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
                Credential URL (optional)
              </label>
              <input
                type="url"
                name="credentialUrl"
                value={formData.credentialUrl}
                onChange={handleChange}
                placeholder="https://..."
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
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                placeholder="Skills covered or credential notes..."
                style={inputStyle}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button type="submit" disabled={submitting} style={buttonStyle}>
                {submitting
                  ? 'Saving...'
                  : editingId
                  ? 'Update Certificate'
                  : 'Save Certificate'}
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

        {/* Certificates List */}
        {loading ? (
          <p style={{ color: '#2d2247' }}>Loading certificates...</p>
        ) : certificates.length === 0 ? (
          <p style={{ color: '#2d2247' }}>No certificates listed yet.</p>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: '20px',
            }}
          >
            {certificates.map((cert) => (
              <div
                key={cert._id}
                style={{
                  backgroundColor: '#f3effd',
                  border: '1px solid #b8a8e6',
                  borderRadius: '12px',
                  padding: '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                }}
              >
                <h3 style={{ margin: 0, color: '#24193d' }}>{cert.title}</h3>
                <p style={{ margin: 0, color: '#4d3d78', fontWeight: 'bold' }}>
                  {cert.issuer}
                  {cert.dateIssued ? ` · ${cert.dateIssued}` : ''}
                </p>

                {cert.description && (
                  <p style={{ margin: 0, color: '#2d2247', lineHeight: '1.5' }}>
                    {cert.description}
                  </p>
                )}

                {cert.credentialUrl && (
                  <a
                    href={cert.credentialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      color: '#362e59',
                      textDecoration: 'underline',
                      fontWeight: 'bold',
                    }}
                  >
                    View Credential
                  </a>
                )}

                {isAdmin && (
                  <div
                    style={{
                      display: 'flex',
                      gap: '10px',
                      marginTop: 'auto',
                      paddingTop: '10px',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => handleEdit(cert)}
                      style={buttonStyle}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(cert._id)}
                      style={{
                        ...buttonStyle,
                        backgroundColor: '#8f243b',
                      }}
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default About;
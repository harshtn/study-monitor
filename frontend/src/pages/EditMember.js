import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate, useParams, Link } from 'react-router-dom';
import '../index.css';
import { API_BASE_URL } from '../utils/api';

const EditMember = () => {
  const { id } = useParams();
  const [formData, setFormData] = useState({
    name: '',
    rollNumber: '',
    year: '',
    degree: '',
    aboutProject: '',
    hobbies: '',
    certificate: '',
    internship: '',
    aboutAim: '',
  });
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMember = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/members/${id}`);
        setFormData({
          name: response.data.name || '',
          rollNumber: response.data.rollNumber || '',
          year: response.data.year || '',
          degree: response.data.degree || '',
          aboutProject: response.data.aboutProject || '',
          hobbies: response.data.hobbies || '',
          certificate: response.data.certificate || '',
          internship: response.data.internship || '',
          aboutAim: response.data.aboutAim || '',
        });
        setLoading(false);
      } catch (err) {
        console.error(err);
        setError('Failed to fetch member details.');
        setLoading(false);
      }
    };
    fetchMember();
  }, [id]);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    setImage(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const data = new FormData();
      Object.keys(formData).forEach(key => data.append(key, formData[key]));
      if (image) {
        data.append('image', image);
      }

      await axios.put(`${API_BASE_URL}/members/${id}`, data, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setSubmitting(false);
      navigate(`/members/${id}`);
    } catch (err) {
      console.error(err);
      setError('Failed to update member. Please try again.');
      setSubmitting(false);
    }
  };

  if (loading) return <div className="loader-screen"><div className="spinner"></div></div>;

  return (
    <div className="member-form-container">
      <Link to={`/members/${id}`} className="back-link" style={{ marginBottom: '20px', display: 'inline-block' }}>Back to Member Details</Link>
      <h2>Edit Member Information</h2>
      {error && <div className="error-message">{error}</div>}
      
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px', backgroundColor: 'white', padding: '30px', borderRadius: '8px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }}>
        <input type="text" name="name" value={formData.name} onChange={handleInputChange} placeholder="Name" required style={{ padding: '12px', border: '1px solid #ddd', borderRadius: '4px' }} />
        <input type="text" name="rollNumber" value={formData.rollNumber} onChange={handleInputChange} placeholder="Roll Number" required style={{ padding: '12px', border: '1px solid #ddd', borderRadius: '4px' }} />
        <input type="text" name="year" value={formData.year} onChange={handleInputChange} placeholder="Year" style={{ padding: '12px', border: '1px solid #ddd', borderRadius: '4px' }} />
        <input type="text" name="degree" value={formData.degree} onChange={handleInputChange} placeholder="Degree" style={{ padding: '12px', border: '1px solid #ddd', borderRadius: '4px' }} />
        <textarea name="aboutProject" value={formData.aboutProject} onChange={handleInputChange} placeholder="About Project" rows="4" style={{ padding: '12px', border: '1px solid #ddd', borderRadius: '4px' }}></textarea>
        <input type="text" name="hobbies" value={formData.hobbies} onChange={handleInputChange} placeholder="Hobbies (comma separated)" style={{ padding: '12px', border: '1px solid #ddd', borderRadius: '4px' }} />
        <input type="text" name="certificate" value={formData.certificate} onChange={handleInputChange} placeholder="Certificate" style={{ padding: '12px', border: '1px solid #ddd', borderRadius: '4px' }} />
        <input type="text" name="internship" value={formData.internship} onChange={handleInputChange} placeholder="Internship" style={{ padding: '12px', border: '1px solid #ddd', borderRadius: '4px' }} />
        <textarea name="aboutAim" value={formData.aboutAim} onChange={handleInputChange} placeholder="About Your Aim" rows="4" style={{ padding: '12px', border: '1px solid #ddd', borderRadius: '4px' }}></textarea>
        
        <div style={{ border: '1px solid #ddd', padding: '10px', borderRadius: '4px' }}>
          <label style={{ display: 'block', marginBottom: '5px', color: '#666' }}>Update Profile Image (leave blank to keep current):</label>
          <input type="file" name="image" onChange={handleImageChange} accept="image/*" />
        </div>

        <button type="submit" disabled={submitting} style={{ backgroundColor: '#0066ff', color: 'white', padding: '15px', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
          {submitting ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
};

export default EditMember;

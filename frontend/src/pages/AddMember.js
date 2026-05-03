import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../utils/api';

const AddMember = () => {
  const navigate = useNavigate();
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
  const [loading, setLoading] = useState(false);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    setImage(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const data = new FormData();
      Object.keys(formData).forEach(key => data.append(key, formData[key]));
      if (image) {
        data.append('image', image);
      }

      await axios.post(`${API_BASE_URL}/members`, data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      navigate('/members');
    } catch (err) {
      console.error(err);
      alert('Failed to add member.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#f5f5f5', minHeight: 'calc(100vh - 40px)', margin: '-40px', padding: '40px', display: 'flex', justifyItems: 'center', justifyContent: 'center', alignItems: 'flex-start' }}>
      <div style={{ backgroundColor: 'white', padding: '40px', borderRadius: '8px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', width: '600px', maxWidth: '100%' }}>
        <h2 style={{ color: '#0066ff', textAlign: 'center', marginBottom: '30px', fontWeight: 'normal', fontSize: '1.8rem' }}>Add Team Member</h2>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <input type="text" name="name" value={formData.name} onChange={handleInputChange} placeholder="Name" required style={inputStyle} />
          <input type="text" name="rollNumber" value={formData.rollNumber} onChange={handleInputChange} placeholder="Roll Number" required style={inputStyle} />
          <input type="text" name="year" value={formData.year} onChange={handleInputChange} placeholder="Year" style={inputStyle} />
          <input type="text" name="degree" value={formData.degree} onChange={handleInputChange} placeholder="Degree" style={inputStyle} />
          <textarea name="aboutProject" value={formData.aboutProject} onChange={handleInputChange} placeholder="About Project" rows="4" style={textareaStyle}></textarea>
          <input type="text" name="hobbies" value={formData.hobbies} onChange={handleInputChange} placeholder="Hobbies (comma separated)" style={inputStyle} />
          <input type="text" name="certificate" value={formData.certificate} onChange={handleInputChange} placeholder="Certificate" style={inputStyle} />
          <input type="text" name="internship" value={formData.internship} onChange={handleInputChange} placeholder="Internship" style={inputStyle} />
          <textarea name="aboutAim" value={formData.aboutAim} onChange={handleInputChange} placeholder="About Your Aim" rows="4" style={textareaStyle}></textarea>
          
          <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #ddd', borderRadius: '4px', padding: '5px' }}>
            <input type="file" onChange={handleImageChange} accept="image/*" style={{ border: 'none', width: '100%' }} />
          </div>

          <button type="submit" disabled={loading} style={{ backgroundColor: '#0066ff', color: 'white', padding: '15px', border: 'none', borderRadius: '8px', fontSize: '1rem', fontWeight: 'bold', cursor: 'pointer', marginTop: '10px' }}>
            {loading ? 'Submitting...' : 'SUBMIT'}
          </button>
        </form>
      </div>
    </div>
  );
};

const commonStyle = {
  width: '100%',
  padding: '12px 15px',
  border: '1px solid #ddd',
  borderRadius: '4px',
  fontSize: '0.95rem',
  color: '#333',
  backgroundColor: 'transparent'
};
const inputStyle = { ...commonStyle };
const textareaStyle = { ...commonStyle, resize: 'vertical' };

export default AddMember;

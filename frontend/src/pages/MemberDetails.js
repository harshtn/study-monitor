import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL, BACKEND_BASE_URL } from '../utils/api';

const MemberDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    const fetchMember = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/members/${id}`);
        setMember(response.data);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setError('Failed to fetch member details.');
        setLoading(false);
      }
    };
    fetchMember();
  }, [id]);

  const handleDelete = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    try {
      await axios.delete(`${API_BASE_URL}/members/${id}`);
      navigate('/members');
    } catch (err) {
      console.error(err);
      alert('Failed to delete member.');
    }
  };

  if (loading) return <div style={{textAlign:'center', marginTop:'50px'}}>Loading...</div>;
  if (error) return <div style={{textAlign:'center', marginTop:'50px', color:'red'}}>{error}</div>;
  if (!member) return <div style={{textAlign:'center', marginTop:'50px'}}>Member not found</div>;

  const hobbiesList = member.hobbies ? member.hobbies.split(',').map(h => h.trim()).filter(h => h) : [];

  return (
    <div style={{ backgroundColor: '#f0f2f5', minHeight: 'calc(100vh - 40px)', margin: '-40px', paddingBottom: '40px' }}>
      
      {/* Top Banner Controls */}
      <div style={{ padding: '20px 40px', display: 'flex', justifyContent: 'space-between', backgroundColor: 'white', borderBottom: '1px solid #ddd' }}>
        <Link to="/members" style={{ color: '#0066ff', textDecoration: 'none', fontWeight: 'bold' }}>
          &larr; Back to Members
        </Link>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            onClick={confirmDelete ? handleDelete : () => setConfirmDelete(true)} 
            style={{ backgroundColor: confirmDelete ? '#cc0000' : '#ff4d4f', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '4px', cursor: 'pointer' }}
          >
            {confirmDelete ? "Click to Confirm Delete" : "Delete Member"}
          </button>
          {confirmDelete && (
             <button onClick={() => setConfirmDelete(false)} style={{ backgroundColor: 'transparent', border: '1px solid #ccc', padding: '8px 15px', borderRadius: '4px', cursor: 'pointer' }}>Cancel</button>
          )}
          <Link to={`/edit-member/${member._id}`} style={{ backgroundColor: '#0066ff', color: 'white', textDecoration: 'none', padding: '8px 15px', borderRadius: '4px', display: 'inline-block' }}>
            Edit
          </Link>
        </div>
      </div>

      <div style={{ maxWidth: '800px', margin: '40px auto', backgroundColor: 'white', borderRadius: '0', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
        
        {/* Cover Image */}
        <div style={{ width: '100%', height: '350px', backgroundColor: '#e2e8f0' }}>
          {member.image ? (
            <img 
              src={`${BACKEND_BASE_URL}/uploads/${member.image}`} 
              alt={member.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              onError={(e)=>{ e.target.onerror = null; e.target.src="https://via.placeholder.com/800x350?text=No+Image" }}
            />
          ) : (
            <div style={{width:'100%', height:'100%', display:'flex', justifyContent:'center', alignItems:'center', color:'#999'}}>No Cover Image</div>
          )}
        </div>

        {/* Profile Header */}
        <div style={{ textAlign: 'center', padding: '30px 20px', borderBottom: '1px solid #eee' }}>
          <h2 style={{ margin: '0 0 10px 0', fontSize: '2rem', color: '#333' }}>{member.name}</h2>
          <p style={{ margin: 0, color: '#666', fontSize: '1.2rem' }}>
            {member.degree && member.year ? `${member.degree} - ${member.year}` : (member.degree || member.year || "")}
          </p>
        </div>

        {/* Details List */}
        <div style={{ padding: '0 40px' }}>
          {member.rollNumber && (
            <div style={{ padding: '20px 0', borderBottom: '1px solid #eee' }}>
              <span style={{ fontWeight: 'bold', color: '#333' }}>Roll Number: </span>
              <span style={{ color: '#555' }}>{member.rollNumber}</span>
            </div>
          )}
          
          {member.aboutProject && (
            <div style={{ padding: '20px 0', borderBottom: '1px solid #eee' }}>
              <span style={{ fontWeight: 'bold', color: '#333' }}>Project: </span>
              <span style={{ color: '#555' }}>{member.aboutProject}</span>
            </div>
          )}

          {member.certificate && (
            <div style={{ padding: '20px 0', borderBottom: '1px solid #eee' }}>
              <span style={{ fontWeight: 'bold', color: '#333' }}>Certificate: </span>
              <span style={{ color: '#555' }}>{member.certificate}</span>
            </div>
          )}

          {member.internship && (
            <div style={{ padding: '20px 0', borderBottom: '1px solid #eee' }}>
              <span style={{ fontWeight: 'bold', color: '#333' }}>Internship: </span>
              <span style={{ color: '#555' }}>{member.internship}</span>
            </div>
          )}

          {member.aboutAim && (
            <div style={{ padding: '20px 0', borderBottom: '1px solid #eee' }}>
              <span style={{ fontWeight: 'bold', color: '#333' }}>About Your Aim: </span>
              <span style={{ color: '#555' }}>{member.aboutAim}</span>
            </div>
          )}

          {hobbiesList.length > 0 && (
            <div style={{ padding: '30px 0 40px 0' }}>
              <h3 style={{ margin: '0 0 15px 0', fontSize: '1.2rem', color: '#333', fontWeight: 'bold' }}>Hobbies:</h3>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {hobbiesList.map((hobby, index) => (
                  <span key={index} style={{
                    backgroundColor: '#0066ff',
                    color: 'white',
                    padding: '8px 16px',
                    borderRadius: '20px',
                    fontSize: '0.9rem',
                    fontWeight: 'bold'
                  }}>
                    {hobby}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
        
      </div>
    </div>
  );
};

export default MemberDetails;

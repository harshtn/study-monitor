import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL, BACKEND_BASE_URL } from '../utils/api';

const ViewMembers = () => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMembers = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/members`);
        setMembers(response.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchMembers();
  }, []);

  if (loading) return <div style={{textAlign:'center', marginTop:'50px'}}>Loading...</div>;

  return (
    <div style={{ backgroundColor: 'white', minHeight: 'calc(100vh - 40px)', margin: '-40px', padding: '40px' }}>
      <h2 style={{ color: '#0066ff', textAlign: 'center', marginBottom: '40px', fontWeight: 'normal', fontSize: '2rem', textTransform: 'uppercase' }}>
        MEET OUR AMAZING TEAM
      </h2>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '30px', maxWidth: '1200px', margin: '0 auto' }}>
        {members.map((member) => (
          <div key={member._id} style={{ 
            backgroundColor: 'white', 
            borderRadius: '8px', 
            boxShadow: '0 4px 15px rgba(0,0,0,0.1)', 
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            border: '1px solid #eee'
          }}>
            <div style={{ height: '200px', width: '100%', backgroundColor: '#f0f0f0' }}>
              {member.image ? (
                <img 
                  src={`${BACKEND_BASE_URL}/uploads/${member.image}`} 
                  alt={member.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={(e)=>{ e.target.onerror = null; e.target.src="https://via.placeholder.com/300?text=No+Image" }}
                />
              ) : (
                <div style={{width:'100%', height:'100%', display:'flex', justifyContent:'center', alignItems:'center', color:'#999'}}>No Image</div>
              )}
            </div>
            
            <div style={{ padding: '20px', textAlign: 'center', flex: 1, display: 'flex', flexDirection: 'column' }}>
              <h3 style={{ margin: '0 0 10px 0', color: '#333', fontSize: '1.4rem' }}>{member.name}</h3>
              <p style={{ margin: '0 0 20px 0', color: '#666' }}>Roll Number: {member.rollNumber}</p>
              
              <div style={{ marginTop: 'auto' }}>
                <Link to={`/members/${member._id}`} style={{
                  display: 'inline-block',
                  backgroundColor: '#0066ff',
                  color: 'white',
                  padding: '10px 25px',
                  borderRadius: '4px',
                  textDecoration: 'none',
                  fontWeight: 'bold',
                  fontSize: '0.9rem'
                }}>
                  VIEW DETAILS
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ViewMembers;

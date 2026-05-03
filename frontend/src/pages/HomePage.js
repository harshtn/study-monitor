import React from 'react';
import { Link } from 'react-router-dom';

const HomePage = () => {
  return (
    <div style={{ 
      backgroundColor: '#212529', 
      minHeight: 'calc(100vh - 40px)', 
      color: 'white', 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px',
      margin: '-40px' // offset standard layout padding
    }}>
      <h1 style={{ fontSize: '3.5rem', fontWeight: 300, letterSpacing: '4px', marginBottom: '15px' }}>
        TEAM 19
      </h1>
      <p style={{ color: '#aaa', fontSize: '1.1rem', marginBottom: '50px' }}>
        Welcome to the 19 Team Management
      </p>
      
      <div style={{ 
        backgroundColor: '#1d3b8f', 
        padding: '30px', 
        borderRadius: '12px', 
        boxShadow: '0 15px 35px rgba(0,0,0,0.4)', 
        width: '450px', 
        textAlign: 'center' 
      }}>
        <h3 style={{ marginBottom: '25px', fontWeight: 'bold', fontSize: '1.2rem' }}>Manage Team</h3>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '20px' }}>
          <Link to="/add-member" style={{ 
            backgroundColor: 'white', color: '#333', padding: '15px 0', 
            borderRadius: '8px', textDecoration: 'none', fontWeight: 'bold', 
            width: '140px', display: 'flex', alignItems: 'center', justifyContent: 'center',
            height: '70px', lineHeight: '1.3'
          }}>
            Add<br/>Member
          </Link>
          <Link to="/members" style={{ 
            backgroundColor: 'white', color: '#333', padding: '15px 0', 
            borderRadius: '8px', textDecoration: 'none', fontWeight: 'bold', 
            width: '140px', display: 'flex', alignItems: 'center', justifyContent: 'center',
            height: '70px', lineHeight: '1.3'
          }}>
            View<br/>Members
          </Link>
        </div>
      </div>
    </div>
  );
};

export default HomePage;

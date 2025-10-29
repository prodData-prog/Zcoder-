import React, { useState, useRef } from 'react';
import { useAuthContext } from "../hooks/useAuthContext";
import { useNavigate } from 'react-router-dom';
import LoadingIcons from 'react-loading-icons';

const Edit_Profile = () => {
  const navigate = useNavigate();
  const { user } = useAuthContext();

  const [error, setError] = useState(null);
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [bio, setBio] = useState('');
  const [profileImage, setProfileImage] = useState(null);
  const [emptyFields, setEmptyFields] = useState([]);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      setError('You must be logged in');
      return;
    }

    setLoading(true);

    const formData = new FormData();
    formData.append('name', name);
    formData.append('age', age);
    formData.append('bio', bio);
    if (profileImage) {
      formData.append('profileImage', profileImage);
    }

    try {
      const response = await fetch('/api/profile', {
        method: 'POST',
        body: formData,
        headers: {
          'Authorization': `Bearer ${user.token}`
        }
      });

      const json = await response.json();

      if (!response.ok) {
        setError(json.error);
        setEmptyFields(json.emptyFields || []);
      } else {
        setName('');
        setAge('');
        setBio('');
        setProfileImage(null);
        setEmptyFields([]);
        navigate('/profile');
      }
    } catch (error) {
      console.error('Error submitting profile:', error);
      setError('An error occurred while submitting the profile');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveProfileImage = () => {
    setProfileImage('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };
  if (loading) {
    return (
      <div className="profile">
        Adding Profile
        <LoadingIcons.BallTriangle style={{ marginLeft: '-15px' }} height={'18px'} fill="var(--batch)" stroke="var(--batch)" />
      </div>
    );
  }
  return (
    <form className="update-profile" onSubmit={handleSubmit}>
        
      <h3>Add Info for Profile</h3>

          <label>Name:</label>
          <input
            type="text"
            onChange={(e) => setName(e.target.value)}
            value={name}
            className={emptyFields.includes('name') ? 'error' : ''}
          />
          <br /><br />

          <label>Age:</label>
          <input
            type="number"
            onChange={(e) => setAge(e.target.value)}
            value={age}
            className={emptyFields.includes('age') ? 'error' : ''}
          />
          <br /><br />

          <label>Bio:</label>
          <input
            type="text"
            onChange={(e) => setBio(e.target.value)}
            value={bio}
            className={emptyFields.includes('bio') ? 'error' : ''}
          />
          <br /><br />

          <label>Profile Image:</label>
          <input
            ref={fileInputRef}
            style={{ fontSize: '12px', padding: '10px' }}
            type="file"
            accept="image/*"
            onChange={(e) => setProfileImage(e.target.files[0])}
          />
          <br /><br />
          <div style={{ display: 'flex' }}>
            <button style={{ marginRight: '20px' }}>Add Profile</button>
            {profileImage && (
              <div>
                <button type="button" onClick={handleRemoveProfileImage}>Remove Profile Photo</button>
              </div>
            )}
          </div>
          <br />
          {error && <div className="error">{error}</div>}
        
    </form>
  );
};

export default Edit_Profile;

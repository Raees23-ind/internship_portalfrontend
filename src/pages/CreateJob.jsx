// frontend/src/pages/CreateJob.jsx
import React, { useState } from 'react';
import API from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function CreateJob(){
  const [title,setTitle] = useState('');
  const [company,setCompany] = useState('');
  const [location,setLocation] = useState('');
  const [description,setDescription] = useState('');
  const [skills,setSkills] = useState('');
  const [salary,setSalary] = useState('');
  const [deadline,setDeadline] = useState('');
  const navigate = useNavigate();

  async function handleSubmit(e){
    e.preventDefault();
    try {
      const payload = { title, company, location, description, skills, salary, deadline };
      await API.post('/jobs/', payload);
      alert('Internship posted');
      navigate('/dashboard-recruiter');
    } catch (err) {
      console.error('create internship err', err.response || err);
      alert('Error posting internship: ' + (err.response?.data?.detail || JSON.stringify(err.response?.data) || err.message));
    }
  }

  return (
    <div className="form-card">
      <h2>Post Internship</h2>
      <form onSubmit={handleSubmit}>
        <label>Title</label><input value={title} onChange={e=>setTitle(e.target.value)} required />
        <label>Company</label><input value={company} onChange={e=>setCompany(e.target.value)} required />
        <label>Location</label><input value={location} onChange={e=>setLocation(e.target.value)} />
        <label>Salary</label><input value={salary} onChange={e=>setSalary(e.target.value)} />
        <label>Deadline</label><input type="date" value={deadline} onChange={e=>setDeadline(e.target.value)} />
        <label>Skills</label><input value={skills} onChange={e=>setSkills(e.target.value)} />
        <label>Description</label><textarea value={description} onChange={e=>setDescription(e.target.value)} required />
        <button>Create</button>
      </form>
    </div>
  )
}

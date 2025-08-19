// frontend/src/pages/Internships.jsx
import React, { useEffect, useMemo, useState } from 'react';
import API from '../services/api';
import JobCard from '../components/JobCard';
import { Link } from 'react-router-dom';

export default function Internships(){
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [location, setLocation] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);
  const perPage = 12;

  useEffect(()=> {
    fetchJobs();
  }, []);

  async function fetchJobs(){
    setLoading(true);
    try{
      const r = await API.get('/jobs/');
      const data = Array.isArray(r.data) ? r.data : (r.data.results || []);
      setJobs(data || []);
    }catch(e){
      console.error('Failed to fetch internships', e);
    }finally{
      setLoading(false);
    }
  }

  const filtered = useMemo(() => {
    let list = Array.isArray(jobs) ? jobs.slice() : [];
    if (q.trim()) {
      const ql = q.toLowerCase();
      list = list.filter(j =>
        (j.title || '').toLowerCase().includes(ql) ||
        (j.company || '').toLowerCase().includes(ql) ||
        (j.skills || '').toLowerCase().includes(ql)
      );
    }
    if (location.trim()) {
      const loc = location.toLowerCase();
      list = list.filter(j => (j.location || '').toLowerCase().includes(loc));
    }
    if (sortBy === 'newest') list.sort((a,b)=> new Date(b.created_at) - new Date(a.created_at));
    if (sortBy === 'oldest') list.sort((a,b)=> new Date(a.created_at) - new Date(b.created_at));
    if (sortBy === 'salary') {
      const num = s => parseInt((s||'').replace(/[^0-9]/g,'')) || 0;
      list.sort((a,b)=> num(b.salary) - num(a.salary));
    }
    return list;
  }, [jobs, q, location, sortBy]);

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const visible = filtered.slice((page-1)*perPage, page*perPage);

  useEffect(()=> { setPage(1); }, [q, location, sortBy]);

  return (
    <div style={{ padding: 24 }} className="container">
      <header style={{ marginBottom: 18 }}>
        <h2 style={{ margin: 0 }}>All Internships</h2>
        <p className="muted" style={{ marginTop: 8 }}>Browse internships posted by recruiters.</p>
      </header>

      <section style={{ display: 'flex', gap: 12, alignItems:'center', marginBottom: 20, flexWrap:'wrap' }}>
        <div style={{ flex: '1 1 420px' }}>
          <input placeholder="Search by role, company or skills (e.g. React, Python)"
                 value={q} onChange={e=>setQ(e.target.value)} />
        </div>
        <div style={{ width: 220 }}>
          <input placeholder="Location (city, remote)" value={location} onChange={e=>setLocation(e.target.value)} />
        </div>
        <div>
          <select value={sortBy} onChange={e=>setSortBy(e.target.value)}>
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="salary">Salary (high → low)</option>
          </select>
        </div>
        <div style={{ marginLeft: 'auto' }}>
          <button className="cta-secondary" onClick={fetchJobs} disabled={loading}>
            {loading ? 'Refreshing…' : 'Refresh'}
          </button>
        </div>
      </section>

      <section>
        { loading ? (
          <div className="auth-card"><p>Loading internships…</p></div>
        ) : total === 0 ? (
          <div className="auth-card">
            <h3 style={{marginTop:0}}>No internships found</h3>
            <p className="muted">Try changing filters or refresh to check new listings.</p>
            <div style={{ marginTop: 8 }}><Link to="/dashboard-student" className="cta-primary">Go to Student Dashboard</Link></div>
          </div>
        ) : (
          <>
            <div style={{ display:'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap:18 }}>
              {visible.map(job => <JobCard key={job.id} job={job} />)}
            </div>

            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginTop:22 }}>
              <div className="muted">{total} internship{total>1?'s':''} found</div>
              <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                <button className="btn-small" onClick={()=>setPage(p => Math.max(1, p-1))} disabled={page===1}>Prev</button>
                <span className="muted" style={{ minWidth:90, textAlign:'center' }}>Page {page} of {totalPages}</span>
                <button className="btn-small" onClick={()=>setPage(p => Math.min(totalPages, p+1))} disabled={page===totalPages}>Next</button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

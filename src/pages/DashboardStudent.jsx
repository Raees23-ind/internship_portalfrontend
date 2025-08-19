// frontend/src/pages/DashboardStudent.jsx
import React, { useEffect, useMemo, useState } from 'react';
import API from '../services/api';
import JobCard from '../components/JobCard';

export default function DashboardStudent(){
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  // UI controls
  const [q, setQ] = useState(''); // search query
  const [location, setLocation] = useState('');
  const [sortBy, setSortBy] = useState('newest'); // newest / oldest / salary
  const [perPage] = useState(12);
  const [page, setPage] = useState(1);

  useEffect(()=> {
    fetchJobs();
  }, []);

  async function fetchJobs(){
    setLoading(true);
    try{
      const r = await API.get('/jobs/');
      setJobs(r.data || []);
    }catch(e){
      console.error('Failed to fetch internships', e);
    }finally{
      setLoading(false);
    }
  }

  // derived filtered list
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

    if (sortBy === 'newest') {
      list.sort((a,b) => new Date(b.created_at) - new Date(a.created_at));
    } else if (sortBy === 'oldest') {
      list.sort((a,b) => new Date(a.created_at) - new Date(b.created_at));
    } else if (sortBy === 'salary') {
      // best-effort: compare numeric parts if present
      list.sort((a,b) => {
        const num = s => parseInt((s||'').replace(/[^0-9]/g,'')) || 0;
        return num(b.salary) - num(a.salary);
      });
    }

    return list;
  }, [jobs, q, location, sortBy]);

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const visible = filtered.slice((page-1)*perPage, page*perPage);

  useEffect(()=> {
    // if page goes beyond range after filter change, reset to 1
    setPage(1);
  }, [q, location, sortBy]);

  return (
    <div style={{padding:24}} className="container">
      <header style={{marginBottom:18}}>
        <h2 style={{margin:0}}>Internships</h2>
        <p className="muted" style={{marginTop:8}}>Browse internships and entry-level roles. Use search and filters to quickly find the right match.</p>
      </header>

      <section className="search-row" style={{display:'flex', gap:12, alignItems:'center', marginBottom:20, flexWrap:'wrap'}}>
        <div className="search-input" style={{flex:'1 1 420px'}}>
          <input
            placeholder="Search by role, company or skills (e.g. React, Python)"
            value={q}
            onChange={e=>setQ(e.target.value)}
            aria-label="Search internships"
          />
        </div>

        <div className="search-input" style={{flex:'0 0 220px'}}>
          <input placeholder="Location (city, remote)" value={location} onChange={e=>setLocation(e.target.value)} />
        </div>

        <div>
          <select value={sortBy} onChange={e=>setSortBy(e.target.value)} aria-label="Sort internships">
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="salary">Salary (high → low)</option>
          </select>
        </div>

        <div style={{marginLeft:'auto'}}>
          <button className="cta-secondary" onClick={fetchJobs}>Refresh</button>
        </div>
      </section>

      <section>
        { loading ? (
          <div className="auth-card"><p>Loading internships…</p></div>
        ) : total === 0 ? (
          <div className="auth-card">
            <h3 style={{marginTop:0}}>No internships found</h3>
            <p className="muted">Try changing your search or filters. You can also refresh to fetch the latest listings.</p>
          </div>
        ) : (
          <>
            <div style={{display:'grid', gridTemplateColumns:'1fr', gap:18}}>
              <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(320px,1fr))', gap:18}}>
                {visible.map(job => (
                  <JobCard key={job.id} job={job} />
                ))}
              </div>
            </div>

            {/* Pagination controls */}
            <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', marginTop:22}}>
              <div className="muted">{total} internship{total>1?'s':''} found</div>
              <div style={{display:'flex', gap:8, alignItems:'center'}}>
                <button className="btn-small" onClick={()=>setPage(p => Math.max(1, p-1))} disabled={page===1}>Prev</button>
                <span className="muted" style={{minWidth:90, textAlign:'center'}}>Page {page} of {totalPages}</span>
                <button className="btn-small" onClick={()=>setPage(p => Math.min(totalPages, p+1))} disabled={page===totalPages}>Next</button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

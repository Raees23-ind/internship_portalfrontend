// frontend/src/pages/DashboardRecruiter.jsx
import React, { useEffect, useState, useRef } from 'react';
import API from '../services/api';
import { useNavigate } from 'react-router-dom';

const REJECTED_KEY = 'rejected_app_ids_v1'; // localStorage key for persisted rejected apps

function readRejected() {
  try {
    const raw = localStorage.getItem(REJECTED_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return new Set(Array.isArray(arr) ? arr.map(String) : []);
  } catch (e) {
    console.warn('readRejected error', e);
    return new Set();
  }
}
function saveRejected(set) {
  try {
    localStorage.setItem(REJECTED_KEY, JSON.stringify(Array.from(set)));
  } catch (e) {
    console.warn('saveRejected error', e);
  }
}
function addRejected(id) {
  const s = readRejected();
  s.add(String(id));
  saveRejected(s);
}
function removeRejected(id) {
  const s = readRejected();
  if (s.has(String(id))) {
    s.delete(String(id));
    saveRejected(s);
  }
}

export default function DashboardRecruiter(){
  const [jobs,setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [me, setMe] = useState(null);
  const [processingIds, setProcessingIds] = useState([]); // apps being updated
  const navigate = useNavigate();
  const username = localStorage.getItem('username');

  // local cache: maps jobId -> array of application objects we've seen
  const appsCacheRef = useRef({});

  useEffect(()=> {
    fetchMyJobs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);

  async function fetchMyJobs(){
    setLoading(true);
    try{
      // Fetch current user from server (reliable source after page refresh)
      let currentUser = null;
      try {
        const um = await API.get('/accounts/me/');
        currentUser = um.data;
        setMe(currentUser);
      } catch (err) {
        console.warn('Could not fetch current user:', err);
        currentUser = null;
      }

      // Fetch jobs (API may return array or paginated object)
      const r = await API.get('/jobs/');
      const data = Array.isArray(r.data) ? r.data : (r.data.results || r.data || []);
      const rawJobs = Array.isArray(data) ? data : [];

      // Robust filter: job.recruiter may be id, username, email or object {id,username,email}
      const my = rawJobs.filter(j => {
        if (!currentUser) {
          if (!username) return false;
          try {
            if (j.recruiter === username) return true;
            if (j.recruiter?.username && j.recruiter.username === username) return true;
            if (j.recruiter?.email && j.recruiter.email === username) return true;
          } catch {}
          return false;
        }

        const uid = currentUser.id;
        const uname = currentUser.username;
        const uemail = currentUser.email;

        if (j.recruiter === uid) return true;
        if (String(j.recruiter) === String(uid)) return true;
        if (j.recruiter === uname) return true;
        if (j.recruiter === uemail) return true;

        if (j.recruiter && typeof j.recruiter === 'object') {
          if (j.recruiter.id && String(j.recruiter.id) === String(uid)) return true;
          if (j.recruiter.username && j.recruiter.username === uname) return true;
          if (j.recruiter.email && j.recruiter.email === uemail) return true;
        }

        if (j.owner && (j.owner === uid || j.owner === uname || j.owner === uemail)) return true;
        if (j.created_by && (j.created_by === uid || j.created_by === uname || j.created_by === uemail)) return true;

        return false;
      });

      setJobs(my);
    }catch(e){
      console.error('Error loading recruiter jobs', e);
      setJobs([]);
    }finally{
      setLoading(false);
    }
  }

  // Utility: merge server list with cached items for the job while deduping by id.
  // Keep 'accepted' and 'pending' state present. Remove items whose ID is in rejected set.
  function mergeWithCache(jobId, serverList = []) {
    const rejectedSet = readRejected();
    const seen = {};
    const merged = [];

    (serverList || []).forEach(a => {
      if (!a || !a.id) return;
      // skip if ID is marked rejected locally
      if (rejectedSet.has(String(a.id))) return;
      seen[a.id] = true;
      merged.push(a);
    });

    const cached = appsCacheRef.current[jobId] || [];
    (cached || []).forEach(a => {
      if (!a || !a.id) return;
      if (seen[a.id]) return;
      if (rejectedSet.has(String(a.id))) return;
      merged.push(a);
    });

    appsCacheRef.current[jobId] = merged.slice();
    return merged;
  }

  function openApplicants(jobId){
    setSelectedJob(jobId);
    API.get('/applications/').then(r=>{
      const arr = Array.isArray(r.data) ? r.data : (r.data.results || r.data || []);
      const filtered = arr.filter(a => {
        if (!a) return false;
        if (a.job === jobId) return true;
        if (a.job && typeof a.job === 'object' && a.job.id === jobId) return true;
        return false;
      });

      // Merge with local cache and filter out rejected IDs
      const merged = mergeWithCache(jobId, filtered);
      setApplications(merged);
    }).catch(e=>{
      console.error(e);
      const fallback = appsCacheRef.current[jobId] || [];
      // filter out any locally rejected ids just in case
      const rejectedSet = readRejected();
      setApplications((fallback || []).filter(a => !rejectedSet.has(String(a.id))));
    });
  }

  // Improved updateStatus: wait for server, use server response (or fetch if needed),
  // persist rejected ids locally so they won't reappear unless server explicitly returns them.
  async function updateStatus(appId, status){
    // disable this app's buttons while processing
    setProcessingIds(prev => Array.from(new Set([...prev, appId])));
    try{
      // send PATCH to server
      const resp = await API.patch(`/applications/${appId}/`, { status });

      // server may return updated object, or minimal response. Try to use returned data.
      const updated = resp?.data;

      if (updated && updated.id) {
        const lower = String((updated.status || '').toLowerCase());

        setApplications(prev => {
          const next = (prev || []).map(a => a && a.id === updated.id ? updated : a).filter(Boolean);

          // If rejected — remove from UI and persist
          if (lower === 'rejected') {
            addRejected(updated.id);
            const removed = next.filter(a => a.id !== updated.id);
            if (selectedJob) {
              appsCacheRef.current[selectedJob] = (appsCacheRef.current[selectedJob] || []).filter(a => a.id !== updated.id);
            }
            alert('Status updated (rejected) — application hidden.');
            return removed;
          }

          // accepted or other -> keep visible and remove from rejected set if present
          removeRejected(updated.id);
          if (selectedJob) {
            appsCacheRef.current[selectedJob] = (appsCacheRef.current[selectedJob] || []).map(a => a.id === updated.id ? updated : a);
          }
          alert('Status updated');
          return next;
        });
        return;
      }

      // If server did not return a useful object, fetch the application from server to be certain
      try {
        const r2 = await API.get(`/applications/${appId}/`);
        const single = r2.data;
        const lower = String((single.status || '').toLowerCase());

        setApplications(prev => {
          const next = (prev || []).map(a => a && a.id === single.id ? single : a).filter(Boolean);

          if (lower === 'rejected') {
            addRejected(single.id);
            const removed = next.filter(a => a.id !== single.id);
            if (selectedJob) {
              appsCacheRef.current[selectedJob] = (appsCacheRef.current[selectedJob] || []).filter(a => a.id !== single.id);
            }
            alert('Status updated (rejected) — application hidden.');
            return removed;
          }

          removeRejected(single.id);
          if (selectedJob) {
            appsCacheRef.current[selectedJob] = (appsCacheRef.current[selectedJob] || []).map(a => a.id === single.id ? single : a);
          }
          alert('Status updated');
          return next;
        });
        return;
      } catch (err2) {
        // fallback to optimistic update if GET also fails
        setApplications(prev => {
          const next = (prev || []).map(a => a && a.id === appId ? { ...a, status } : a).filter(Boolean);
          if (String(status).toLowerCase() === 'rejected') {
            addRejected(appId);
            const removed = next.filter(a => a.id !== appId);
            if (selectedJob) {
              appsCacheRef.current[selectedJob] = (appsCacheRef.current[selectedJob] || []).filter(a => a.id !== appId);
            }
            alert('Status updated (rejected) — application hidden.');
            return removed;
          }
          removeRejected(appId);
          if (selectedJob) {
            appsCacheRef.current[selectedJob] = (appsCacheRef.current[selectedJob] || []).map(a => a.id === appId ? { ...a, status } : a);
          }
          alert('Status updated');
          return next;
        });
      }
    } catch(e){
      console.error('updateStatus error', e);
      const msg = e?.response?.data?.detail || e?.response?.data || e?.message || 'Failed to update status';
      alert(typeof msg === 'string' ? msg : 'Failed to update status');
    } finally {
      // re-enable buttons for this app
      setProcessingIds(prev => prev.filter(id => id !== appId));
    }
  }

  async function handleDeleteJob(jobId){
    if (!window.confirm('Delete this internship permanently?')) return;
    try{
      await API.delete(`/jobs/${jobId}/`);
      setJobs(prev => prev.filter(j => j.id !== jobId));
      if (selectedJob === jobId) { setSelectedJob(null); setApplications([]); }
      delete appsCacheRef.current[jobId];
      alert('Internship deleted');
    }catch(e){ console.error(e); alert('Error deleting'); }
  }

  function handleEditJob(job){
    const newTitle = window.prompt('Edit internship title', job.title);
    if (!newTitle || newTitle === job.title) return;
    API.patch(`/jobs/${job.id}/`, { title: newTitle })
      .then(()=> fetchMyJobs())
      .catch(err => { console.error(err); alert('Error updating'); });
  }

  return (
    <div style={{padding:24}} className="container">
      <section className="hero" style={{minHeight: 'auto', paddingTop: 28, paddingBottom: 28}}>
        <div className="hero-inner" style={{alignItems:'flex-start'}}>
          <div className="hero-left">
            <h1 style={{fontSize:32}}>Your Internships</h1>
            <p className="lead" style={{marginBottom:12}}>Manage the internships you posted. Create new internships, view applicants, and update application status.</p>
            <div className="cta-group">
              <button className="cta-primary" onClick={()=>navigate('/create-job')}>Post New Internship</button>
              <button className="cta-secondary" onClick={fetchMyJobs}>Refresh</button>
            </div>
          </div>

          <div className="hero-right" style={{marginLeft:20}}>
            <div className="showcase-card">
              <h4 style={{color:'#064d4a'}}>Quick Recruiter Tips</h4>
              <p style={{color:'#465666', marginTop:8, fontSize:14}}>
                Complete internship descriptions, include skills & salary, and review applications regularly to hire faster.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section style={{marginTop:20}}>
        {loading ? <p>Loading your internships...</p> :
          jobs.length === 0 ? (
            <div className="auth-card">
              <h3>No internships yet</h3>
              <p className="muted">You haven't posted any internship listings. Click "Post New Internship" to create one.</p>
            </div>
          ) : (
            <div style={{display:'grid', gridTemplateColumns:'1fr 380px', gap:20, alignItems:'start'}}>
              <div>
                <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(320px,1fr))', gap:18}}>
                  {jobs.map(job => (
                    <article key={job.id} className="job-card fadeUp" style={{minHeight:120}}>
                      <div>
                        <h3 style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                          <span>{job.title}</span>
                          <small style={{fontSize:12, color:'#556'}}>internship</small>
                        </h3>
                        <p className="muted" style={{marginTop:6}}>{job.company} • {job.location}</p>
                        {job.salary && <p style={{marginTop:8, fontWeight:700}}>Salary: {job.salary}</p>}
                        <p style={{marginTop:8, color:'#556'}}>{job.skills}</p>
                      </div>

                      <div style={{marginTop:12, display:'flex', gap:8, justifyContent:'flex-end'}}>
                        <button className="btn-small btn-view-applicants" onClick={()=>openApplicants(job.id)}>View Applicants</button>
                        <button className="btn-small btn-edit" onClick={()=>handleEditJob(job)}>Edit</button>
                        <button className="btn-small btn-delete" onClick={()=>handleDeleteJob(job.id)}>Delete</button>
                      </div>
                    </article>
                  ))}
                </div>
              </div>

              {/* Applicants panel */}
              <aside>
                <div className="auth-card">
                  <h3 style={{marginTop:0}}>Applicants</h3>
                  {!selectedJob && <p className="muted">Select an internship and click "View Applicants" to see applicants here.</p>}
                  {selectedJob && applications.length === 0 && <p className="muted">No applicants yet for this internship.</p>}
                  {applications.length > 0 && (
                    <ul style={{listStyle:'none', padding:0, margin:0, display:'grid', gap:10}}>
                      {applications.map(a => (
                        <li key={a.id} style={{background:'#fff', padding:12, borderRadius:10, border:'1px solid rgba(2,6,23,0.04)'}}>
                          <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                            <div>
                              <div style={{fontWeight:700}}>{a.student}</div>
                              <div style={{color:'#6b7280', fontSize:13}}>{a.applied_at ? new Date(a.applied_at).toLocaleString() : ''}</div>
                            </div>
                            <div style={{textAlign:'right'}}>
                              <div style={{fontWeight:700, color: a.status === 'accepted' ? '#0f5132' : a.status === 'rejected' ? '#7f1d1d' : '#344054'}}>
                                {a.status}
                              </div>
                            </div>
                          </div>

                          {a.resume_text && <details style={{marginTop:8}}>
                            <summary style={{cursor:'pointer'}}>Resume / Intro</summary>
                            <pre style={{whiteSpace:'pre-wrap', marginTop:8}}>{a.resume_text}</pre>
                          </details>}

                          {a.resume_file && <div style={{marginTop:8}}>
                            <a href={a.resume_file?.startsWith('http') ? a.resume_file : `https://internship-portalbackend.onrender.com${a.resume_file}`} target="_blank" rel="noreferrer">Download resume</a>
                          </div>}

                          <div style={{marginTop:10, display:'flex', gap:8}}>
                            <button
                              className="btn-small btn-accept"
                              onClick={()=>updateStatus(a.id,'accepted')}
                              disabled={processingIds.includes(a.id)}
                              style={{ background: '#0f5132', opacity: processingIds.includes(a.id) ? 0.6 : 1 }}
                            >
                              {processingIds.includes(a.id) ? 'Processing…' : 'Accept'}
                            </button>

                            <button
                              className="btn-small btn-reject"
                              onClick={()=>updateStatus(a.id,'rejected')}
                              disabled={processingIds.includes(a.id)}
                              style={{ background: '#7f1d1d', opacity: processingIds.includes(a.id) ? 0.6 : 1 }}
                            >
                              {processingIds.includes(a.id) ? 'Processing…' : 'Reject'}
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </aside>
            </div>
          )
        }
      </section>
    </div>
  );
}

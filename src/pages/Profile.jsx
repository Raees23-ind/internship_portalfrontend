// frontend/src/pages/Profile.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import '../styles/styles.css';
import JobCard from '../components/JobCard'; // use existing JobCard for consistent visuals

export default function Profile() {
  const [me, setMe] = useState(null);
  const [form, setForm] = useState({});
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const [applications, setApplications] = useState(null); // null = loading
  const [jobsMap, setJobsMap] = useState({});
  const [appsLoading, setAppsLoading] = useState(false);
  const [appsError, setAppsError] = useState(null);

  const navigate = useNavigate();

  // helper to build picture URL if backend returns path
  const profilePicUrl = (pic) => {
    if (!pic) return null;
    if (pic.startsWith('http')) return pic;
    return `https://internship-portalbackend.onrender.com${pic}`;
  };

  // load profile
  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      try {
        const res = await API.get('/accounts/me/');
        if (!mounted) return;
        setMe(res.data);
        setForm({
          username: res.data.username || '',
          email: res.data.email || '',
          contact_number: res.data.contact_number || '',
          location: res.data.location || '',
          qualification: res.data.qualification || '',
          company_name: res.data.company_name || '',
        });
      } catch (err) {
        console.error('Fetch profile error', err);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  // load applications (only useful for students)
  useEffect(() => {
    if (!me) return;
    if (!me.role || !me.role.toLowerCase().includes('student')) {
      setApplications([]); // no apps for recruiters here
      return;
    }

    let mounted = true;
    (async () => {
      setAppsLoading(true);
      setAppsError(null);
      try {
        // Try a few likely endpoints in order for different backends
        const tryUrls = [
          '/applications/my-applications/',
          `/applications/?student=${me.id}`,
          `/applications/?applicant=${me.id}`,
          '/applications/',
        ];

        let apps = null;
        for (const url of tryUrls) {
          try {
            const r = await API.get(url);
            const data = Array.isArray(r.data) ? r.data : (r.data.results || r.data);
            if (url === '/applications/' && Array.isArray(data)) {
              // fallback: filter by user id if endpoint returns all
              apps = data.filter(a => {
                const uid = a.student?.id || a.student || a.applicant?.id || a.applicant || a.user?.id || a.user;
                return String(uid) === String(me.id);
              });
            } else {
              apps = data;
            }
            break;
          } catch (_) {
            // try next url
          }
        }

        if (!mounted) return;
        if (!apps) {
          setApplications([]);
          setAppsError('Applications endpoint not found.');
          setAppsLoading(false);
          return;
        }

        setApplications(Array.isArray(apps) ? apps : []);
        // gather job ids and fetch jobs
        const jobIds = new Set();
        (apps || []).forEach(a => {
          if (a.job && typeof a.job === 'object' && a.job.id) jobIds.add(a.job.id);
          else if (a.job) jobIds.add(a.job);
        });

        if (jobIds.size > 0) {
          const ids = Array.from(jobIds).join(',');
          try {
            const jr = await API.get(`/jobs/?ids=${ids}`);
            const jobsList = Array.isArray(jr.data) ? jr.data : (jr.data.results || jr.data);
            const map = {};
            (jobsList || []).forEach(j => { if (j?.id) map[j.id] = j; });
            if (mounted) setJobsMap(map);
          } catch {
            // fallback: fetch individually
            const map = {};
            await Promise.all(Array.from(jobIds).map(async id => {
              try {
                const jr = await API.get(`/jobs/${id}/`);
                map[id] = jr.data;
              } catch (e) { /* ignore */ }
            }));
            if (mounted) setJobsMap(map);
          }
        }
      } catch (err) {
        console.error('Load applications error', err);
        if (mounted) setAppsError('Failed to load applications.');
      } finally {
        if (mounted) setAppsLoading(false);
      }
    })();

    return () => { mounted = false; };
  }, [me]);

  // save profile edits
  async function saveProfile(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await API.patch('/accounts/me/', form);
      const r = await API.get('/accounts/me/');
      setMe(r.data);
      setEditMode(false);
      try { localStorage.setItem('username', r.data.username || r.data.email || ''); } catch {}
    } catch (err) {
      console.error('Save profile error', err);
      alert('Could not save profile.');
    } finally {
      setSaving(false);
    }
  }

  // upload profile picture
  async function uploadPic(e) {
    e.preventDefault();
    if (!file) return alert('Choose file');
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('profile_pic', file);
      await API.patch('/accounts/me/', fd);
      const r = await API.get('/accounts/me/');
      setMe(r.data);
      setFile(null);
      const input = document.querySelector('input[name="profile_pic"]');
      if (input) input.value = '';
    } catch (err) {
      console.error('Upload error', err);
      alert('Upload failed.');
    } finally {
      setUploading(false);
    }
  }

  function viewJob(jobId) {
    if (!jobId) return;
    navigate(`/jobs/${jobId}`);
  }

  if (loading && !me) return <div className="pf-container">Loading profile…</div>;
  if (!me) return <div className="pf-container">No profile data</div>;

  const isStudent = me.role && me.role.toLowerCase().includes('student');

  return (
    <div className="pf-container">
      <div className="pf-top">
        <h2>Profile</h2>
      </div>

      <div className="pf-grid">
        {/* LEFT: profile card + upload */}
        <aside className="pf-left">
          <div className="pf-card pf-card-compact">
            <div className="pf-avatar-row">
              {me.profile_pic ? (
                <img className="pf-avatar" src={profilePicUrl(me.profile_pic)} alt="avatar" />
              ) : (
                <div className="pf-avatar pf-fallback">{(me.username || me.email || 'U').slice(0, 2).toUpperCase()}</div>
              )}
              <div>
                <div className="pf-username">{me.username || me.email}</div>
                <div className="pf-email">{me.email}</div>
                <div className="pf-role">{me.role ? me.role.charAt(0).toUpperCase() + me.role.slice(1) : 'User'}</div>
              </div>
            </div>

            <div className="pf-mini-info">
              <div><strong>Contact</strong><div className="pf-mini-val">{me.contact_number || '—'}</div></div>
              <div><strong>Location</strong><div className="pf-mini-val">{me.location || '—'}</div></div>
              <div><strong>Qualification</strong><div className="pf-mini-val">{me.qualification || '—'}</div></div>
            </div>

            <div className="pf-actions">
              <button className="pf-btn" onClick={() => setEditMode(v => !v)}>{editMode ? 'Close' : 'Edit profile'}</button>
            </div>
          </div>

          <div className="pf-card pf-upload-card" style={{ marginTop: 12 }}>
            <div className="pf-card-title">Upload profile picture</div>
            <form onSubmit={uploadPic}>
              <input name="profile_pic" type="file" accept="image/*" onChange={e => setFile(e.target.files[0])} />
              <div style={{ marginTop: 10 }}>
                <button className="cta-primary" type="submit" disabled={uploading}>{uploading ? 'Uploading…' : 'Upload'}</button>
              </div>
            </form>
          </div>
        </aside>

        {/* RIGHT: account details + applied internships */}
        <main className="pf-main">
          <div className="pf-card">
            <div className="pf-card-head">
              <div>
                <h3>Account details</h3>
                <div className="pf-muted">Basic account information</div>
              </div>
              <div className="pf-appcount">{applications ? applications.length : '—'} applications</div>
            </div>

            {!editMode ? (
              <div className="pf-details-two">
                <div>
                  <div className="pf-label">Username</div>
                  <div className="pf-val">{me.username || '—'}</div>

                  <div className="pf-label">Email</div>
                  <div className="pf-val">{me.email || '—'}</div>
                </div>

                <div>
                  <div className="pf-label">Contact</div>
                  <div className="pf-val">{me.contact_number || '—'}</div>

                  <div className="pf-label">Location</div>
                  <div className="pf-val">{me.location || '—'}</div>
                </div>

                <div className="pf-full">
                  <div className="pf-label">Qualification</div>
                  <div className="pf-val">{me.qualification || '—'}</div>
                </div>
              </div>
            ) : (
              <form onSubmit={saveProfile} className="pf-form">
                <div className="pf-details-two">
                  <div>
                    <div className="pf-label">Username</div>
                    <input value={form.username || ''} onChange={e => setForm(prev => ({ ...prev, username: e.target.value }))} />
                  </div>
                  <div>
                    <div className="pf-label">Email</div>
                    <input value={form.email || ''} onChange={e => setForm(prev => ({ ...prev, email: e.target.value }))} />
                  </div>

                  <div>
                    <div className="pf-label">Contact</div>
                    <input value={form.contact_number || ''} onChange={e => setForm(prev => ({ ...prev, contact_number: e.target.value }))} />
                  </div>
                  <div>
                    <div className="pf-label">Location</div>
                    <input value={form.location || ''} onChange={e => setForm(prev => ({ ...prev, location: e.target.value }))} />
                  </div>

                  <div className="pf-full">
                    <div className="pf-label">Qualification</div>
                    <input value={form.qualification || ''} onChange={e => setForm(prev => ({ ...prev, qualification: e.target.value }))} />
                  </div>
                </div>

                <div style={{ marginTop: 12 }}>
                  <button className="cta-primary" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
                  <button type="button" className="pf-ghost" onClick={() => setEditMode(false)} style={{ marginLeft: 8 }}>Cancel</button>
                </div>
              </form>
            )}
          </div>

          {isStudent && (
            <section style={{ marginTop: 16 }}>
              <h3 style={{ marginBottom: 10 }}>Applied internships</h3>

              {appsLoading && <div className="pf-card">Loading applications…</div>}
              {appsError && <div style={{ color: 'crimson' }}>{appsError}</div>}

              {!appsLoading && applications && applications.length === 0 && (
                <div className="pf-card">You haven't applied to any internships yet.</div>
              )}

              {!appsLoading && applications && applications.length > 0 && (
                <div className="pf-grid-jobs">
                  {applications.map(app => {
                    let job = null;
                    if (app.job && typeof app.job === 'object' && app.job.id) job = app.job;
                    else if (app.job && typeof app.job === 'number') job = jobsMap[app.job];
                    else if (app.job && app.job.id) job = app.job;

                    const resolvedJob = job || { title: app.position || 'Applied role', company_name: app.company, location: app.location, salary: app.salary, skills: app.skills };

                    // application status (default pending)
                    const status = (app.status ? String(app.status).toLowerCase() : 'pending');

                    // determine display label
                    const statusLabel = status === 'accepted' ? 'Accepted' : status === 'rejected' ? 'Rejected' : 'Pending';

                    return (
                      <div key={app.id} className="pf-job-wrap" style={{ position: 'relative' }}>
                        { typeof JobCard === 'function' ? (
                          <div>
                            <JobCard job={resolvedJob} />
                            {/* Status badge */}
                           
                          </div>
                        ) : (
                          // fallback: minimal info (no extra status/view)
                          <div className="pf-job-compact">
                            <div className="pf-job-compact-body">
                              <div className="pf-job-compact-left">
                                <div className="pf-job-title">{resolvedJob.title}</div>
                                <div className="pf-job-meta">{resolvedJob.company_name || resolvedJob.company}{resolvedJob.location ? ` • ${resolvedJob.location}` : ''}</div>
                                {resolvedJob.salary && <div className="pf-job-salary">Salary: <strong>{resolvedJob.salary}</strong></div>}
                              </div>
                            </div>
                            <div className={`app-status app-status-${status}`} style={{ marginTop: 8 }}>
                              {statusLabel}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </main>
      </div>
    </div>
  );
}

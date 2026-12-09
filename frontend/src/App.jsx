import { useCallback, useEffect, useState } from 'react';
import { authApi, getStoredToken, jobsApi, setStoredToken } from './api/client';
import { ApplyDialog } from './components/ApplyDialog';
import { AuthModal } from './components/AuthModal';
import { JobCard } from './components/JobCard';
import { JobDetailDialog } from './components/JobDetailDialog';
import { MyApplicationsView } from './components/MyApplicationsView';
import { ProfileView } from './components/ProfileView';
import { RecruiterDashboardView } from './components/RecruiterDashboardView';

export function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [activeView, setActiveView] = useState('jobs');

  const [jobsPage, setJobsPage] = useState({
    content: [],
    page: 0,
    size: 9,
    totalElements: 0,
    totalPages: 0,
    last: true,
  });
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [jobsError, setJobsError] = useState('');

  const [filters, setFilters] = useState({
    q: '',
    location: '',
    employmentType: '',
    workMode: '',
    experienceLevel: '',
    page: 0,
  });
  const [draftFilters, setDraftFilters] = useState({
    q: '',
    location: '',
    employmentType: '',
    workMode: '',
    experienceLevel: '',
  });

  const [authModal, setAuthModal] = useState({ open: false, mode: 'login' });
  const [detailJob, setDetailJob] = useState(null);
  const [applyJob, setApplyJob] = useState(null);
  const [pendingApplyJob, setPendingApplyJob] = useState(null);
  const [notice, setNotice] = useState('');

  const notify = useCallback((message) => {
    setNotice(message);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 4500);
    return () => clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setAuthReady(true);
      return;
    }
    authApi
      .me()
      .then((user) => {
        setCurrentUser(user);
      })
      .catch(() => {
        setStoredToken(null);
        setCurrentUser(null);
      })
      .finally(() => {
        setAuthReady(true);
      });
  }, []);

  const fetchJobs = useCallback(async (activeFilters) => {
    setLoadingJobs(true);
    setJobsError('');
    try {
      const data = await jobsApi.browse({
        ...activeFilters,
        size: 9,
      });
      setJobsPage(data);
    } catch (err) {
      setJobsError(err.message || 'Could not load job openings. Make sure the API is running.');
    } finally {
      setLoadingJobs(false);
    }
  }, []);

  useEffect(() => {
    if (!authReady) return;
    fetchJobs(filters);
  }, [authReady, filters, currentUser?.id, fetchJobs]);

  function handleSearchSubmit(event) {
    event.preventDefault();
    setFilters({ ...draftFilters, page: 0 });
  }

  function handleClearFilters() {
    const empty = {
      q: '',
      location: '',
      employmentType: '',
      workMode: '',
      experienceLevel: '',
    };
    setDraftFilters(empty);
    setFilters({ ...empty, page: 0 });
  }

  function handleAuthSuccess(authResponse) {
    setStoredToken(authResponse.token);
    setCurrentUser(authResponse.user);
    setAuthModal({ open: false, mode: 'login' });
    notify(`Welcome, ${authResponse.user.fullName}`);

    if (pendingApplyJob) {
      if (authResponse.user.role === 'JOB_SEEKER') {
        setApplyJob(pendingApplyJob);
      } else {
        notify('Signed in as Recruiter. Switch to Recruiter Workspace to post or review jobs.');
      }
      setPendingApplyJob(null);
    }
  }

  function handleLogout() {
    setStoredToken(null);
    setCurrentUser(null);
    setActiveView('jobs');
    notify('You have been signed out');
  }

  function handleStartApply(job) {
    setDetailJob(null);
    if (!currentUser) {
      setPendingApplyJob(job);
      setAuthModal({ open: true, mode: 'login' });
      return;
    }
    if (currentUser.role !== 'JOB_SEEKER') {
      notify('Only Job Seeker accounts can submit job applications.');
      return;
    }
    setApplyJob(job);
  }

  function handleApplicationCreated() {
    setApplyJob(null);
    fetchJobs(filters);
    notify('Application submitted successfully!');
  }

  const hasActiveFilter = Boolean(
    filters.q ||
      filters.location ||
      filters.employmentType ||
      filters.workMode ||
      filters.experienceLevel,
  );

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="container header-inner">
          <div className="brand-group">
            <button
              type="button"
              className="brand-button"
              onClick={() => setActiveView('jobs')}
            >
              <span className="brand-mark" aria-hidden="true">
                CB
              </span>
              <span className="brand-text">
                <strong>CareerBridge</strong>
                <small>Job Portal System</small>
              </span>
            </button>
          </div>

          <nav className="primary-nav" aria-label="Primary navigation">
            <button
              type="button"
              className={`nav-btn ${activeView === 'jobs' ? 'is-active' : ''}`}
              onClick={() => setActiveView('jobs')}
            >
              Browse Jobs
            </button>

            {currentUser?.role === 'JOB_SEEKER' && (
              <button
                type="button"
                className={`nav-btn ${activeView === 'applications' ? 'is-active' : ''}`}
                onClick={() => setActiveView('applications')}
              >
                My Applications
              </button>
            )}

            {currentUser?.role === 'RECRUITER' && (
              <button
                type="button"
                className={`nav-btn ${activeView === 'recruiter' ? 'is-active' : ''}`}
                onClick={() => setActiveView('recruiter')}
              >
                Recruiter Workspace
              </button>
            )}

            {currentUser && (
              <button
                type="button"
                className={`nav-btn ${activeView === 'profile' ? 'is-active' : ''}`}
                onClick={() => setActiveView('profile')}
              >
                Profile
              </button>
            )}
          </nav>

          <div className="auth-controls">
            {currentUser ? (
              <>
                <span className="user-pill">
                  <span className="user-role-tag">
                    {currentUser.role === 'RECRUITER' ? 'Recruiter' : 'Seeker'}
                  </span>
                  <span className="user-name">{currentUser.fullName}</span>
                </span>
                <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setAuthModal({ open: true, mode: 'login' })}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setAuthModal({ open: true, mode: 'register' })}
                >
                  Create Account
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <div className="toast-region" role="status" aria-live="polite">
        {notice && <div className="toast-banner">{notice}</div>}
      </div>

      <main className="container main-content">
        {activeView === 'jobs' && (
          <>
            <section className="hero-banner" aria-labelledby="hero-heading">
              <div className="hero-copy">
                <span className="hero-eyebrow">Spring Boot · React · MySQL</span>
                <h1 id="hero-heading">Connect talent with high-impact engineering teams.</h1>
                <p>
                  Explore open roles posted directly by verified recruiters, or switch to a recruiter
                  workspace to publish openings and manage your hiring pipeline.
                </p>
              </div>

              <search className="search-panel">
                <form
                  onSubmit={handleSearchSubmit}
                  className="search-form"
                  aria-label="Filter open jobs"
                >
                  <div className="search-row-top">
                    <div className="form-group">
                      <label htmlFor="search-q">Role, company, or skill</label>
                      <input
                        id="search-q"
                        name="q"
                        type="search"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        placeholder="e.g., Java, Spring Boot, React..."
                        value={draftFilters.q}
                        onChange={(e) =>
                          setDraftFilters((prev) => ({ ...prev, q: e.target.value }))
                        }
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="search-loc">Location</label>
                      <input
                        id="search-loc"
                        name="location"
                        type="text"
                        placeholder="e.g., Bengaluru, Remote"
                        value={draftFilters.location}
                        onChange={(e) =>
                          setDraftFilters((prev) => ({ ...prev, location: e.target.value }))
                        }
                      />
                    </div>
                    <div className="search-submit-wrap">
                      <button type="submit" className="btn btn-primary">
                        Search Jobs
                      </button>
                    </div>
                  </div>

                  <div className="search-row-filters">
                    <div className="form-group">
                      <label htmlFor="filter-type">Job Type</label>
                      <select
                        id="filter-type"
                        name="employmentType"
                        value={draftFilters.employmentType}
                        onChange={(e) =>
                          setDraftFilters((prev) => ({
                            ...prev,
                            employmentType: e.target.value,
                          }))
                        }
                      >
                        <option value="">All types</option>
                        <option value="FULL_TIME">Full-time</option>
                        <option value="PART_TIME">Part-time</option>
                        <option value="CONTRACT">Contract</option>
                        <option value="INTERNSHIP">Internship</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label htmlFor="filter-mode">Work Mode</label>
                      <select
                        id="filter-mode"
                        name="workMode"
                        value={draftFilters.workMode}
                        onChange={(e) =>
                          setDraftFilters((prev) => ({ ...prev, workMode: e.target.value }))
                        }
                      >
                        <option value="">All modes</option>
                        <option value="REMOTE">Remote</option>
                        <option value="HYBRID">Hybrid</option>
                        <option value="ONSITE">On-site</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label htmlFor="filter-exp">Experience</label>
                      <select
                        id="filter-exp"
                        name="experienceLevel"
                        value={draftFilters.experienceLevel}
                        onChange={(e) =>
                          setDraftFilters((prev) => ({
                            ...prev,
                            experienceLevel: e.target.value,
                          }))
                        }
                      >
                        <option value="">All levels</option>
                        <option value="ENTRY">Entry Level</option>
                        <option value="MID">Mid Level</option>
                        <option value="SENIOR">Senior</option>
                        <option value="LEAD">Lead / Principal</option>
                      </select>
                    </div>

                    {hasActiveFilter && (
                      <div className="filter-clear-wrap">
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={handleClearFilters}
                        >
                          Clear Filters
                        </button>
                      </div>
                    )}
                  </div>
                </form>
              </search>
            </section>

            <section className="results-section" aria-labelledby="results-heading">
              <div className="results-header">
                <h2 id="results-heading">
                  Open Positions{' '}
                  <span className="results-count">({jobsPage.totalElements})</span>
                </h2>
                {currentUser?.role === 'RECRUITER' && (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => setActiveView('recruiter')}
                  >
                    Manage My Job Postings →
                  </button>
                )}
              </div>

              {jobsError && (
                <div className="alert alert-error" role="alert">
                  {jobsError}
                </div>
              )}

              {loadingJobs ? (
                <p className="empty-state">Loading open jobs...</p>
              ) : jobsPage.content.length === 0 ? (
                <div className="empty-panel">
                  <h3>No matching job openings found</h3>
                  <p>Try adjusting your search keywords or clearing filters.</p>
                  {hasActiveFilter && (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={handleClearFilters}
                    >
                      Reset Search
                    </button>
                  )}
                </div>
              ) : (
                <>
                  <div className="jobs-grid">
                    {jobsPage.content.map((job) => (
                      <JobCard
                        key={job.id}
                        job={job}
                        currentUser={currentUser}
                        onViewDetails={setDetailJob}
                        onApply={handleStartApply}
                      />
                    ))}
                  </div>

                  {jobsPage.totalPages > 1 && (
                    <nav className="pagination-bar" aria-label="Job results pagination">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={jobsPage.page === 0}
                        onClick={() =>
                          setFilters((prev) => ({ ...prev, page: Math.max(prev.page - 1, 0) }))
                        }
                      >
                        ← Previous
                      </button>
                      <span className="pagination-info">
                        Page {jobsPage.page + 1} of {jobsPage.totalPages}
                      </span>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={jobsPage.last}
                        onClick={() =>
                          setFilters((prev) => ({ ...prev, page: prev.page + 1 }))
                        }
                      >
                        Next →
                      </button>
                    </nav>
                  )}
                </>
              )}
            </section>
          </>
        )}

        {activeView === 'applications' && currentUser?.role === 'JOB_SEEKER' && (
          <MyApplicationsView
            onBrowseJobs={() => setActiveView('jobs')}
            onNotify={notify}
          />
        )}

        {activeView === 'recruiter' && currentUser?.role === 'RECRUITER' && (
          <RecruiterDashboardView
            currentUser={currentUser}
            onNotify={notify}
            onJobsChanged={() => fetchJobs(filters)}
          />
        )}

        {activeView === 'profile' && currentUser && (
          <ProfileView
            currentUser={currentUser}
            onUserUpdated={setCurrentUser}
            onNotify={notify}
          />
        )}
      </main>

      <AuthModal
        open={authModal.open}
        initialMode={authModal.mode}
        onClose={() => {
          setAuthModal({ open: false, mode: 'login' });
          setPendingApplyJob(null);
        }}
        onAuthSuccess={handleAuthSuccess}
      />

      <JobDetailDialog
        job={detailJob}
        currentUser={currentUser}
        onClose={() => setDetailJob(null)}
        onApply={handleStartApply}
      />

      <ApplyDialog
        job={applyJob}
        onClose={() => setApplyJob(null)}
        onApplied={handleApplicationCreated}
      />
    </div>
  );
}

export default App;

import { useEffect, useState } from 'react';
import { applicationsApi } from '../api/client';
import {
  APPLICATION_STATUS_LABELS,
  EMPLOYMENT_TYPE_LABELS,
  WORK_MODE_LABELS,
  formatDate,
} from '../utils/formatters';

export function MyApplicationsView({ onBrowseJobs, onNotify }) {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [withdrawingId, setWithdrawingId] = useState(null);
  const [error, setError] = useState('');

  async function loadApplications() {
    setLoading(true);
    setError('');
    try {
      const data = await applicationsApi.myApplications();
      setApplications(data);
    } catch (err) {
      setError(err.message || 'Failed to load your applications');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadApplications();
  }, []);

  async function handleWithdraw(application) {
    setWithdrawingId(application.id);
    try {
      await applicationsApi.withdraw(application.id);
      setApplications((prev) => prev.filter((item) => item.id !== application.id));
      onNotify(`Withdrew application for ${application.jobTitle}`);
    } catch (err) {
      setError(err.message || 'Could not withdraw application');
    } finally {
      setWithdrawingId(null);
    }
  }

  return (
    <section className="page-section" aria-labelledby="my-apps-heading">
      <div className="section-header">
        <div>
          <h2 id="my-apps-heading">My Applications</h2>
          <p className="section-subtitle">
            Track real-time hiring status across all roles you have applied to.
          </p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={onBrowseJobs}>
          Browse Open Jobs
        </button>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <p className="empty-state">Loading your applications...</p>
      ) : applications.length === 0 ? (
        <div className="empty-panel">
          <h3>No applications submitted yet</h3>
          <p>Explore open positions and submit your first application to track progress here.</p>
          <button type="button" className="btn btn-primary" onClick={onBrowseJobs}>
            Explore Jobs
          </button>
        </div>
      ) : (
        <div className="applications-grid">
          {applications.map((app) => (
            <article key={app.id} className="application-card">
              <header className="application-card-header">
                <div>
                  <p className="job-company">{app.companyName}</p>
                  <h3 className="job-title">{app.jobTitle}</h3>
                  <p className="application-meta">
                    {app.jobLocation} · {WORK_MODE_LABELS[app.workMode] || app.workMode} ·{' '}
                    {EMPLOYMENT_TYPE_LABELS[app.employmentType] || app.employmentType}
                  </p>
                </div>
                <span className={`badge status-badge status-${app.status.toLowerCase()}`}>
                  {APPLICATION_STATUS_LABELS[app.status] || app.status}
                </span>
              </header>

              <p className="application-cover">{app.coverLetter}</p>

              <footer className="application-card-footer">
                <span className="job-posted">
                  Applied {formatDate(app.appliedAt)} · Job status: {app.jobStatus}
                </span>
                <div className="job-card-actions">
                  {app.resumeUrl && (
                    <a
                      href={app.resumeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary btn-sm"
                    >
                      Resume ↗
                    </a>
                  )}
                  {app.status !== 'HIRED' && (
                    <button
                      type="button"
                      className="btn btn-danger-outline btn-sm"
                      disabled={withdrawingId === app.id}
                      onClick={() => handleWithdraw(app)}
                    >
                      {withdrawingId === app.id ? 'Withdrawing...' : 'Withdraw'}
                    </button>
                  )}
                </div>
              </footer>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

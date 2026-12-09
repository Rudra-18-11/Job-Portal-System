import { useEffect, useState } from 'react';
import { applicationsApi } from '../api/client';
import { APPLICATION_STATUS_LABELS, formatDate, parseSkills } from '../utils/formatters';
import { ModalDialog } from './ModalDialog';

const STATUS_OPTIONS = ['APPLIED', 'REVIEWING', 'SHORTLISTED', 'HIRED', 'REJECTED'];

export function ApplicantsDialog({ job, onClose, onStatusUpdated }) {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!job) return;
    let cancelled = false;
    setLoading(true);
    setError('');

    applicationsApi
      .forJob(job.id)
      .then((list) => {
        if (!cancelled) setApplications(list);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Failed to load applicants');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [job]);

  if (!job) {
    return null;
  }

  async function handleStatusChange(applicationId, nextStatus) {
    setUpdatingId(applicationId);
    setError('');
    try {
      const updated = await applicationsApi.updateStatus(applicationId, nextStatus);
      setApplications((prev) => prev.map((a) => (a.id === applicationId ? updated : a)));
      onStatusUpdated();
    } catch (err) {
      setError(err.message || 'Could not update application status');
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <ModalDialog
      open={Boolean(job)}
      onClose={onClose}
      title={`Applicants · ${job.title}`}
      subtitle={`${job.companyName} · ${applications.length} ${applications.length === 1 ? 'candidate' : 'candidates'}`}
      size="lg"
    >
      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <p className="empty-state">Loading candidates...</p>
      ) : applications.length === 0 ? (
        <div className="empty-panel">
          <h3>No applications yet</h3>
          <p>When job seekers apply to this role, their profiles and cover letters will appear here.</p>
        </div>
      ) : (
        <div className="applicants-list">
          {applications.map((app) => {
            const skills = parseSkills(app.applicantSkills);
            return (
              <article key={app.id} className="applicant-card">
                <header className="applicant-header">
                  <div>
                    <h3 className="applicant-name">{app.applicantName}</h3>
                    <p className="applicant-sub">
                      {app.applicantEmail}
                      {app.applicantLocation ? ` · ${app.applicantLocation}` : ''}
                    </p>
                    {app.applicantHeadline && (
                      <p className="applicant-headline">{app.applicantHeadline}</p>
                    )}
                  </div>
                  <div className="applicant-status-control">
                    <label htmlFor={`status-${app.id}`} className="visually-hidden">
                      Status for {app.applicantName}
                    </label>
                    <select
                      id={`status-${app.id}`}
                      value={app.status}
                      disabled={updatingId === app.id}
                      className={`status-select status-${app.status.toLowerCase()}`}
                      onChange={(e) => handleStatusChange(app.id, e.target.value)}
                    >
                      {STATUS_OPTIONS.map((status) => (
                        <option key={status} value={status}>
                          {APPLICATION_STATUS_LABELS[status]}
                        </option>
                      ))}
                    </select>
                  </div>
                </header>

                {skills.length > 0 && (
                  <ul className="skill-list">
                    {skills.map((s) => (
                      <li key={s} className="skill-pill">
                        {s}
                      </li>
                    ))}
                  </ul>
                )}

                <p className="applicant-cover">{app.coverLetter}</p>

                <footer className="applicant-footer">
                  <span className="job-posted">Applied {formatDate(app.appliedAt)}</span>
                  {app.resumeUrl && (
                    <a
                      href={app.resumeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary btn-sm"
                    >
                      View Resume ↗
                    </a>
                  )}
                </footer>
              </article>
            );
          })}
        </div>
      )}
    </ModalDialog>
  );
}

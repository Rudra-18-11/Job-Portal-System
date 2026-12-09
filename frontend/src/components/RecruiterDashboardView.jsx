import { useEffect, useState } from 'react';
import { jobsApi } from '../api/client';
import {
  EMPLOYMENT_TYPE_LABELS,
  WORK_MODE_LABELS,
  formatDate,
  formatSalaryRange,
} from '../utils/formatters';
import { ApplicantsDialog } from './ApplicantsDialog';
import { JobFormDialog } from './JobFormDialog';

export function RecruiterDashboardView({ currentUser, onNotify, onJobsChanged }) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [applicantsJob, setApplicantsJob] = useState(null);
  const [busyJobId, setBusyJobId] = useState(null);

  async function loadMyJobs() {
    setLoading(true);
    setError('');
    try {
      const data = await jobsApi.myJobs();
      setJobs(data);
    } catch (err) {
      setError(err.message || 'Failed to load posted jobs');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMyJobs();
  }, []);

  const openCount = jobs.filter((j) => j.status === 'OPEN').length;
  const closedCount = jobs.filter((j) => j.status === 'CLOSED').length;
  const totalApplicants = jobs.reduce((sum, j) => sum + (j.applicationCount || 0), 0);

  async function handleToggleStatus(job) {
    const nextStatus = job.status === 'OPEN' ? 'CLOSED' : 'OPEN';
    setBusyJobId(job.id);
    try {
      const updated = await jobsApi.updateStatus(job.id, nextStatus);
      setJobs((prev) => prev.map((item) => (item.id === job.id ? updated : item)));
      onJobsChanged();
      onNotify(`Marked "${job.title}" as ${nextStatus}`);
    } catch (err) {
      setError(err.message || 'Could not update job status');
    } finally {
      setBusyJobId(null);
    }
  }

  async function handleDelete(job) {
    setBusyJobId(job.id);
    try {
      await jobsApi.remove(job.id);
      setJobs((prev) => prev.filter((item) => item.id !== job.id));
      onJobsChanged();
      onNotify(`Deleted job "${job.title}"`);
    } catch (err) {
      setError(err.message || 'Could not delete job');
    } finally {
      setBusyJobId(null);
    }
  }

  function handleJobSaved(saved, isEdit) {
    setFormOpen(false);
    setEditingJob(null);
    if (isEdit) {
      setJobs((prev) => prev.map((item) => (item.id === saved.id ? saved : item)));
      onNotify(`Updated "${saved.title}"`);
    } else {
      setJobs((prev) => [saved, ...prev]);
      onNotify(`Published new job "${saved.title}"`);
    }
    onJobsChanged();
  }

  return (
    <section className="page-section" aria-labelledby="recruiter-heading">
      <div className="section-header">
        <div>
          <h2 id="recruiter-heading">Recruiter Workspace</h2>
          <p className="section-subtitle">
            Post new job openings, manage active listings, and review candidate applications.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setEditingJob(null);
            setFormOpen(true);
          }}
        >
          + Post New Job
        </button>
      </div>

      <div className="stats-grid" aria-label="Recruiter summary metrics">
        <div className="stat-card">
          <span className="stat-label">Open Roles</span>
          <strong className="stat-value">{openCount}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Closed Roles</span>
          <strong className="stat-value">{closedCount}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Total Applicants</span>
          <strong className="stat-value">{totalApplicants}</strong>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <p className="empty-state">Loading your job postings...</p>
      ) : jobs.length === 0 ? (
        <div className="empty-panel">
          <h3>You have not posted any jobs yet</h3>
          <p>Publish your first role to start receiving applications from job seekers.</p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setEditingJob(null);
              setFormOpen(true);
            }}
          >
            Post Your First Job
          </button>
        </div>
      ) : (
        <div className="recruiter-jobs-list">
          {jobs.map((job) => (
            <article key={job.id} className="recruiter-job-card">
              <div className="recruiter-job-main">
                <div className="recruiter-job-top">
                  <h3>{job.title}</h3>
                  <span
                    className={`badge ${job.status === 'OPEN' ? 'badge-open' : 'badge-closed'}`}
                  >
                    {job.status}
                  </span>
                </div>
                <p className="application-meta">
                  {job.companyName} · {job.location} · {WORK_MODE_LABELS[job.workMode]} ·{' '}
                  {EMPLOYMENT_TYPE_LABELS[job.employmentType]} ·{' '}
                  {formatSalaryRange(job.salaryMin, job.salaryMax)}
                </p>
                <p className="job-posted">
                  Posted {formatDate(job.createdAt)} ·{' '}
                  <strong>{job.applicationCount}</strong>{' '}
                  {job.applicationCount === 1 ? 'applicant' : 'applicants'}
                </p>
              </div>

              <div className="recruiter-job-actions">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setApplicantsJob(job)}
                >
                  Applicants ({job.applicationCount})
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setEditingJob(job);
                    setFormOpen(true);
                  }}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={busyJobId === job.id}
                  onClick={() => handleToggleStatus(job)}
                >
                  {job.status === 'OPEN' ? 'Close' : 'Reopen'}
                </button>
                <button
                  type="button"
                  className="btn btn-danger-outline btn-sm"
                  disabled={busyJobId === job.id}
                  onClick={() => handleDelete(job)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <JobFormDialog
        open={formOpen}
        editingJob={editingJob}
        defaultCompany={currentUser?.companyName || ''}
        onClose={() => {
          setFormOpen(false);
          setEditingJob(null);
        }}
        onSaved={handleJobSaved}
      />

      <ApplicantsDialog
        job={applicantsJob}
        onClose={() => setApplicantsJob(null)}
        onStatusUpdated={() => {
          loadMyJobs();
          onNotify('Updated applicant status');
        }}
      />
    </section>
  );
}

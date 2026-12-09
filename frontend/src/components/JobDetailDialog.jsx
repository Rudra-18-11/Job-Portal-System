import {
  EMPLOYMENT_TYPE_LABELS,
  EXPERIENCE_LEVEL_LABELS,
  WORK_MODE_LABELS,
  formatDate,
  formatSalaryRange,
  parseSkills,
} from '../utils/formatters';
import { ModalDialog } from './ModalDialog';

export function JobDetailDialog({ job, currentUser, onClose, onApply }) {
  if (!job) {
    return null;
  }

  const skills = parseSkills(job.skillsRequired);
  const canApply = (!currentUser || currentUser.role === 'JOB_SEEKER') && job.status === 'OPEN';

  return (
    <ModalDialog
      open={Boolean(job)}
      onClose={onClose}
      title={job.title}
      subtitle={`${job.companyName} · ${job.location}`}
      size="lg"
    >
      <div className="detail-meta-grid">
        <div className="detail-meta-item">
          <span className="detail-meta-label">Work Mode</span>
          <strong>{WORK_MODE_LABELS[job.workMode] || job.workMode}</strong>
        </div>
        <div className="detail-meta-item">
          <span className="detail-meta-label">Type</span>
          <strong>{EMPLOYMENT_TYPE_LABELS[job.employmentType] || job.employmentType}</strong>
        </div>
        <div className="detail-meta-item">
          <span className="detail-meta-label">Experience</span>
          <strong>{EXPERIENCE_LEVEL_LABELS[job.experienceLevel] || job.experienceLevel}</strong>
        </div>
        <div className="detail-meta-item">
          <span className="detail-meta-label">Compensation</span>
          <strong>{formatSalaryRange(job.salaryMin, job.salaryMax)}</strong>
        </div>
      </div>

      {skills.length > 0 && (
        <section className="detail-section">
          <h3>Skills &amp; Technologies</h3>
          <ul className="skill-list">
            {skills.map((skill) => (
              <li key={skill} className="skill-pill">
                {skill}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="detail-section">
        <h3>Role Description</h3>
        <div className="detail-description">{job.description}</div>
      </section>

      <footer className="detail-footer">
        <div className="detail-recruiter-note">
          Posted by <strong>{job.recruiterName}</strong> on {formatDate(job.createdAt)} ·{' '}
          {job.applicationCount} {job.applicationCount === 1 ? 'applicant' : 'applicants'}
        </div>
        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
          {canApply && (
            <button
              type="button"
              className="btn btn-primary"
              disabled={job.hasApplied}
              onClick={() => onApply(job)}
            >
              {job.hasApplied
                ? 'Already Applied'
                : currentUser
                  ? 'Apply for this Role'
                  : 'Sign in to Apply'}
            </button>
          )}
        </div>
      </footer>
    </ModalDialog>
  );
}

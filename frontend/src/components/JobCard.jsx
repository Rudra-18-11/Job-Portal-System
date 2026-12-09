import {
  EMPLOYMENT_TYPE_LABELS,
  EXPERIENCE_LEVEL_LABELS,
  WORK_MODE_LABELS,
  formatDate,
  formatSalaryRange,
  parseSkills,
} from '../utils/formatters';

export function JobCard({ job, currentUser, onViewDetails, onApply }) {
  const skills = parseSkills(job.skillsRequired);
  const isSeeker = currentUser?.role === 'JOB_SEEKER';
  const isOwner = currentUser?.role === 'RECRUITER' && currentUser?.id === job.recruiterId;

  return (
    <article className="job-card">
      <header className="job-card-header">
        <div className="job-card-title-wrap">
          <p className="job-company">{job.companyName}</p>
          <h3 className="job-title">
            <button
              type="button"
              className="job-title-btn"
              onClick={() => onViewDetails(job)}
            >
              {job.title}
            </button>
          </h3>
        </div>
        <div className="job-badges">
          <span className={`badge badge-mode badge-${job.workMode.toLowerCase()}`}>
            {WORK_MODE_LABELS[job.workMode] || job.workMode}
          </span>
          {job.hasApplied && <span className="badge badge-applied">Applied</span>}
          {isOwner && <span className="badge badge-owner">Your Listing</span>}
        </div>
      </header>

      <div className="job-card-body">
        <dl className="job-meta-list">
          <div>
            <dt className="visually-hidden">Location</dt>
            <dd>{job.location}</dd>
          </div>
          <div>
            <dt className="visually-hidden">Employment type</dt>
            <dd>{EMPLOYMENT_TYPE_LABELS[job.employmentType] || job.employmentType}</dd>
          </div>
          <div>
            <dt className="visually-hidden">Experience level</dt>
            <dd>{EXPERIENCE_LEVEL_LABELS[job.experienceLevel] || job.experienceLevel}</dd>
          </div>
        </dl>

        <p className="job-salary">{formatSalaryRange(job.salaryMin, job.salaryMax)}</p>
        <p className="job-snippet">{job.description}</p>

        {skills.length > 0 && (
          <ul className="skill-list" aria-label="Required skills">
            {skills.slice(0, 5).map((skill) => (
              <li key={skill} className="skill-pill">
                {skill}
              </li>
            ))}
            {skills.length > 5 && <li className="skill-pill skill-more">+{skills.length - 5}</li>}
          </ul>
        )}
      </div>

      <footer className="job-card-footer">
        <span className="job-posted">
          Posted {formatDate(job.createdAt)} · {job.applicationCount}{' '}
          {job.applicationCount === 1 ? 'applicant' : 'applicants'}
        </span>
        <div className="job-card-actions">
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => onViewDetails(job)}>
            Details
          </button>
          {(!currentUser || isSeeker) && job.status === 'OPEN' && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={job.hasApplied}
              onClick={() => onApply(job)}
            >
              {job.hasApplied ? 'Applied' : 'Apply Now'}
            </button>
          )}
        </div>
      </footer>
    </article>
  );
}

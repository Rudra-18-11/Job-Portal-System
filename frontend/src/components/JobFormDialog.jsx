import { useEffect, useState } from 'react';
import { jobsApi } from '../api/client';
import { ModalDialog } from './ModalDialog';

export function JobFormDialog({ open, editingJob, defaultCompany, onClose, onSaved }) {
  const [title, setTitle] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [location, setLocation] = useState('');
  const [employmentType, setEmploymentType] = useState('FULL_TIME');
  const [workMode, setWorkMode] = useState('HYBRID');
  const [experienceLevel, setExperienceLevel] = useState('MID');
  const [salaryMin, setSalaryMin] = useState('');
  const [salaryMax, setSalaryMax] = useState('');
  const [skillsRequired, setSkillsRequired] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    if (!open) return;
    setError('');
    setFieldErrors({});
    if (editingJob) {
      setTitle(editingJob.title || '');
      setCompanyName(editingJob.companyName || '');
      setLocation(editingJob.location || '');
      setEmploymentType(editingJob.employmentType || 'FULL_TIME');
      setWorkMode(editingJob.workMode || 'HYBRID');
      setExperienceLevel(editingJob.experienceLevel || 'MID');
      setSalaryMin(editingJob.salaryMin != null ? String(editingJob.salaryMin) : '');
      setSalaryMax(editingJob.salaryMax != null ? String(editingJob.salaryMax) : '');
      setSkillsRequired(editingJob.skillsRequired || '');
      setDescription(editingJob.description || '');
    } else {
      setTitle('');
      setCompanyName(defaultCompany || '');
      setLocation('');
      setEmploymentType('FULL_TIME');
      setWorkMode('HYBRID');
      setExperienceLevel('MID');
      setSalaryMin('');
      setSalaryMax('');
      setSkillsRequired('');
      setDescription('');
    }
  }, [open, editingJob, defaultCompany]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setFieldErrors({});
    setSubmitting(true);

    const payload = {
      title,
      companyName,
      location,
      employmentType,
      workMode,
      experienceLevel,
      salaryMin: salaryMin.trim() === '' ? null : Number(salaryMin),
      salaryMax: salaryMax.trim() === '' ? null : Number(salaryMax),
      skillsRequired,
      description,
      status: editingJob ? editingJob.status : 'OPEN',
    };

    try {
      const saved = editingJob
        ? await jobsApi.update(editingJob.id, payload)
        : await jobsApi.create(payload);
      onSaved(saved, Boolean(editingJob));
    } catch (err) {
      setError(err.message || 'Could not save job posting');
      if (err.fieldErrors) {
        setFieldErrors(err.fieldErrors);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={editingJob ? 'Edit Job Posting' : 'Post a New Job Opening'}
      subtitle="Provide clear role expectations and required skills to attract qualified candidates."
      size="lg"
    >
      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="stack-form">
        <div className="form-row-2">
          <div className="form-group">
            <label htmlFor="job-title">
              Job title <span aria-hidden="true">*</span>
            </label>
            <input
              id="job-title"
              name="title"
              type="text"
              required
              minLength={3}
              maxLength={160}
              placeholder="e.g., Senior Java Spring Boot Engineer"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              aria-invalid={Boolean(fieldErrors.title)}
            />
            {fieldErrors.title && <span className="field-error">{fieldErrors.title}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="job-company">
              Company name <span aria-hidden="true">*</span>
            </label>
            <input
              id="job-company"
              name="companyName"
              type="text"
              required
              maxLength={150}
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              aria-invalid={Boolean(fieldErrors.companyName)}
            />
            {fieldErrors.companyName && (
              <span className="field-error">{fieldErrors.companyName}</span>
            )}
          </div>
        </div>

        <div className="form-row-2">
          <div className="form-group">
            <label htmlFor="job-location">
              Location <span aria-hidden="true">*</span>
            </label>
            <input
              id="job-location"
              name="location"
              type="text"
              required
              maxLength={120}
              placeholder="e.g., Bengaluru, India or Remote"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              aria-invalid={Boolean(fieldErrors.location)}
            />
            {fieldErrors.location && <span className="field-error">{fieldErrors.location}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="job-skills">Required skills (comma-separated)</label>
            <input
              id="job-skills"
              name="skillsRequired"
              type="text"
              maxLength={500}
              placeholder="Java, Spring Boot, React, MySQL"
              value={skillsRequired}
              onChange={(e) => setSkillsRequired(e.target.value)}
            />
          </div>
        </div>

        <div className="form-row-3">
          <div className="form-group">
            <label htmlFor="job-type">Employment type</label>
            <select
              id="job-type"
              name="employmentType"
              value={employmentType}
              onChange={(e) => setEmploymentType(e.target.value)}
            >
              <option value="FULL_TIME">Full-time</option>
              <option value="PART_TIME">Part-time</option>
              <option value="CONTRACT">Contract</option>
              <option value="INTERNSHIP">Internship</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="job-mode">Work mode</label>
            <select
              id="job-mode"
              name="workMode"
              value={workMode}
              onChange={(e) => setWorkMode(e.target.value)}
            >
              <option value="ONSITE">On-site</option>
              <option value="HYBRID">Hybrid</option>
              <option value="REMOTE">Remote</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="job-exp">Experience level</label>
            <select
              id="job-exp"
              name="experienceLevel"
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
            >
              <option value="ENTRY">Entry Level</option>
              <option value="MID">Mid Level</option>
              <option value="SENIOR">Senior</option>
              <option value="LEAD">Lead / Principal</option>
            </select>
          </div>
        </div>

        <div className="form-row-2">
          <div className="form-group">
            <label htmlFor="job-sal-min">Minimum annual salary (₹)</label>
            <input
              id="job-sal-min"
              name="salaryMin"
              type="number"
              min={0}
              step={10000}
              placeholder="e.g., 1200000"
              value={salaryMin}
              onChange={(e) => setSalaryMin(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="job-sal-max">Maximum annual salary (₹)</label>
            <input
              id="job-sal-max"
              name="salaryMax"
              type="number"
              min={0}
              step={10000}
              placeholder="e.g., 2400000"
              value={salaryMax}
              onChange={(e) => setSalaryMax(e.target.value)}
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="job-desc">
            Job description <span aria-hidden="true">*</span>
          </label>
          <textarea
            id="job-desc"
            name="description"
            rows={7}
            required
            minLength={20}
            maxLength={10000}
            placeholder="Describe responsibilities, tech stack, and qualifications..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            aria-invalid={Boolean(fieldErrors.description)}
          />
          {fieldErrors.description && (
            <span className="field-error">{fieldErrors.description}</span>
          )}
        </div>

        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting
              ? 'Saving...'
              : editingJob
                ? 'Save Changes'
                : 'Publish Job Opening'}
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}

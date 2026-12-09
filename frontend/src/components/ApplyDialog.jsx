import { useEffect, useState } from 'react';
import { applicationsApi } from '../api/client';
import { ModalDialog } from './ModalDialog';

export function ApplyDialog({ job, onClose, onApplied }) {
  const [coverLetter, setCoverLetter] = useState('');
  const [resumeUrl, setResumeUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    if (job) {
      setCoverLetter('');
      setResumeUrl('');
      setError('');
      setFieldErrors({});
    }
  }, [job]);

  if (!job) {
    return null;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setFieldErrors({});
    setSubmitting(true);

    try {
      const created = await applicationsApi.apply(job.id, {
        coverLetter,
        resumeUrl: resumeUrl.trim() || null,
      });
      onApplied(created);
    } catch (err) {
      setError(err.message || 'Could not submit application');
      if (err.fieldErrors) {
        setFieldErrors(err.fieldErrors);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ModalDialog
      open={Boolean(job)}
      onClose={onClose}
      title={`Apply to ${job.title}`}
      subtitle={`${job.companyName} · ${job.location}`}
      size="md"
    >
      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="stack-form">
        <div className="form-group">
          <label htmlFor="apply-resume">Resume / Portfolio URL (optional)</label>
          <input
            id="apply-resume"
            name="resumeUrl"
            type="url"
            placeholder="https://example.com/your-resume.pdf"
            maxLength={500}
            value={resumeUrl}
            onChange={(e) => setResumeUrl(e.target.value)}
            aria-invalid={Boolean(fieldErrors.resumeUrl)}
          />
          {fieldErrors.resumeUrl && <span className="field-error">{fieldErrors.resumeUrl}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="apply-cover">
            Cover letter / pitch <span aria-hidden="true">*</span>
          </label>
          <textarea
            id="apply-cover"
            name="coverLetter"
            rows={6}
            required
            minLength={10}
            maxLength={5000}
            placeholder="Highlight your relevant Java, Spring Boot, React, or database experience..."
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
            aria-describedby="apply-cover-hint"
            aria-invalid={Boolean(fieldErrors.coverLetter)}
          />
          <span id="apply-cover-hint" className="field-hint">
            Minimum 10 characters. Sent directly to the hiring recruiter.
          </span>
          {fieldErrors.coverLetter && <span className="field-error">{fieldErrors.coverLetter}</span>}
        </div>

        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Submitting...' : 'Submit Application'}
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}

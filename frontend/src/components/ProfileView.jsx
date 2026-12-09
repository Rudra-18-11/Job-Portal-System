import { useState } from 'react';
import { usersApi } from '../api/client';

export function ProfileView({ currentUser, onUserUpdated, onNotify }) {
  const [fullName, setFullName] = useState(currentUser.fullName || '');
  const [companyName, setCompanyName] = useState(currentUser.companyName || '');
  const [headline, setHeadline] = useState(currentUser.headline || '');
  const [skills, setSkills] = useState(currentUser.skills || '');
  const [location, setLocation] = useState(currentUser.location || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      const updated = await usersApi.updateProfile({
        fullName,
        companyName: currentUser.role === 'RECRUITER' ? companyName : null,
        headline,
        skills: currentUser.role === 'JOB_SEEKER' ? skills : null,
        location,
      });
      onUserUpdated(updated);
      onNotify('Profile saved');
    } catch (err) {
      setError(err.message || 'Could not update profile');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="page-section profile-section" aria-labelledby="profile-heading">
      <div className="section-header">
        <div>
          <h2 id="profile-heading">Account Profile</h2>
          <p className="section-subtitle">
            {currentUser.email} ·{' '}
            {currentUser.role === 'RECRUITER' ? 'Recruiter Account' : 'Job Seeker Account'}
          </p>
        </div>
      </div>

      <div className="profile-card">
        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="stack-form">
          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="prof-name">
                Full name <span aria-hidden="true">*</span>
              </label>
              <input
                id="prof-name"
                type="text"
                required
                minLength={2}
                maxLength={120}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="prof-location">Location</label>
              <input
                id="prof-location"
                type="text"
                maxLength={120}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
          </div>

          {currentUser.role === 'RECRUITER' && (
            <div className="form-group">
              <label htmlFor="prof-company">
                Company name <span aria-hidden="true">*</span>
              </label>
              <input
                id="prof-company"
                type="text"
                required
                maxLength={150}
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="prof-headline">Professional headline</label>
            <input
              id="prof-headline"
              type="text"
              maxLength={180}
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
            />
          </div>

          {currentUser.role === 'JOB_SEEKER' && (
            <div className="form-group">
              <label htmlFor="prof-skills">Skills (comma-separated)</label>
              <input
                id="prof-skills"
                type="text"
                maxLength={500}
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
              />
            </div>
          )}

          <div className="modal-actions">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}

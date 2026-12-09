import { useEffect, useState } from 'react';
import { authApi } from '../api/client';
import { ModalDialog } from './ModalDialog';

export function AuthModal({ open, initialMode = 'login', onClose, onAuthSuccess }) {
  const [mode, setMode] = useState(initialMode);
  const [role, setRole] = useState('JOB_SEEKER');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [companyName, setCompanyName] = useState('');
  const [headline, setHeadline] = useState('');
  const [skills, setSkills] = useState('');
  const [location, setLocation] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setError('');
      setFieldErrors({});
      setShowPassword(false);
    }
  }, [open, initialMode]);

  function fillDemo(demoEmail) {
    setMode('login');
    setEmail(demoEmail);
    setPassword('Password123!');
    setError('');
    setFieldErrors({});
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setFieldErrors({});
    setSubmitting(true);

    try {
      const result =
        mode === 'login'
          ? await authApi.login({ email, password })
          : await authApi.register({
              fullName,
              email,
              password,
              role,
              companyName: role === 'RECRUITER' ? companyName : null,
              headline,
              skills: role === 'JOB_SEEKER' ? skills : null,
              location,
            });
      onAuthSuccess(result);
    } catch (err) {
      setError(err.message || 'Authentication failed');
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
      title={mode === 'login' ? 'Sign in to CareerBridge' : 'Create your CareerBridge account'}
      subtitle={
        mode === 'login'
          ? 'Access your applications or manage open roles.'
          : 'Choose whether you are hiring talent or looking for your next role.'
      }
      size="md"
    >
      <div className="tabs-bar" role="tablist" aria-label="Authentication mode">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'login'}
          className={`tab-btn ${mode === 'login' ? 'is-active' : ''}`}
          onClick={() => {
            setMode('login');
            setError('');
            setFieldErrors({});
          }}
        >
          Sign In
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'register'}
          className={`tab-btn ${mode === 'register' ? 'is-active' : ''}`}
          onClick={() => {
            setMode('register');
            setError('');
            setFieldErrors({});
          }}
        >
          Create Account
        </button>
      </div>

      {mode === 'login' && (
        <div className="demo-box">
          <span className="demo-label">Quick demo accounts:</span>
          <div className="demo-actions">
            <button
              type="button"
              className="btn-chip"
              onClick={() => fillDemo('seeker@demo.dev')}
            >
              Demo Job Seeker
            </button>
            <button
              type="button"
              className="btn-chip"
              onClick={() => fillDemo('recruiter@acme.dev')}
            >
              Demo Recruiter
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="stack-form" noValidate={false}>
        {mode === 'register' && (
          <fieldset className="role-fieldset">
            <legend>Account role</legend>
            <div className="choice-grid">
              <label className="choice-card">
                <input
                  type="radio"
                  name="role"
                  value="JOB_SEEKER"
                  checked={role === 'JOB_SEEKER'}
                  onChange={() => setRole('JOB_SEEKER')}
                />
                <span className="choice-title">Job Seeker</span>
                <span className="choice-desc">Browse openings, apply, and track status.</span>
              </label>
              <label className="choice-card">
                <input
                  type="radio"
                  name="role"
                  value="RECRUITER"
                  checked={role === 'RECRUITER'}
                  onChange={() => setRole('RECRUITER')}
                />
                <span className="choice-title">Recruiter</span>
                <span className="choice-desc">Post openings and review applicants.</span>
              </label>
            </div>
          </fieldset>
        )}

        {mode === 'register' && (
          <div className="form-group">
            <label htmlFor="auth-fullname">
              Full name <span aria-hidden="true">*</span>
            </label>
            <input
              id="auth-fullname"
              name="fullName"
              type="text"
              autoComplete="name"
              required
              minLength={2}
              maxLength={120}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              aria-invalid={Boolean(fieldErrors.fullName)}
            />
            {fieldErrors.fullName && <span className="field-error">{fieldErrors.fullName}</span>}
          </div>
        )}

        <div className="form-group">
          <label htmlFor="auth-email">
            Email address <span aria-hidden="true">*</span>
          </label>
          <input
            id="auth-email"
            name="email"
            type="email"
            autoComplete="username"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={Boolean(fieldErrors.email)}
          />
          {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
        </div>

        <div className="form-group">
          <div className="label-row">
            <label htmlFor="auth-password">
              Password <span aria-hidden="true">*</span>
            </label>
            <button
              type="button"
              className="btn-link"
              aria-pressed={showPassword}
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? 'Hide password' : 'Show password'}
            </button>
          </div>
          <input
            id="auth-password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            required
            minLength={mode === 'register' ? 8 : 1}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-describedby="auth-password-hint"
            aria-invalid={Boolean(fieldErrors.password)}
          />
          {mode === 'register' && (
            <span id="auth-password-hint" className="field-hint">
              Minimum 8 characters.
            </span>
          )}
          {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
        </div>

        {mode === 'register' && role === 'RECRUITER' && (
          <div className="form-group">
            <label htmlFor="auth-company">
              Company name <span aria-hidden="true">*</span>
            </label>
            <input
              id="auth-company"
              name="companyName"
              type="text"
              autoComplete="organization"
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
        )}

        {mode === 'register' && (
          <>
            <div className="form-row-2">
              <div className="form-group">
                <label htmlFor="auth-headline">Headline</label>
                <input
                  id="auth-headline"
                  name="headline"
                  type="text"
                  maxLength={180}
                  placeholder={
                    role === 'RECRUITER' ? 'e.g., Technical Recruiter' : 'e.g., Java & React Developer'
                  }
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="auth-location">Location</label>
                <input
                  id="auth-location"
                  name="location"
                  type="text"
                  maxLength={120}
                  placeholder="e.g., Bengaluru, India"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
            </div>

            {role === 'JOB_SEEKER' && (
              <div className="form-group">
                <label htmlFor="auth-skills">Key skills (comma-separated)</label>
                <input
                  id="auth-skills"
                  name="skills"
                  type="text"
                  maxLength={500}
                  placeholder="Java, Spring Boot, React, MySQL"
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                />
              </div>
            )}
          </>
        )}

        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting
              ? mode === 'login'
                ? 'Signing in...'
                : 'Creating account...'
              : mode === 'login'
                ? 'Sign In'
                : 'Create Account'}
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}

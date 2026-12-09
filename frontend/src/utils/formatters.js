export const EMPLOYMENT_TYPE_LABELS = {
  FULL_TIME: 'Full-time',
  PART_TIME: 'Part-time',
  CONTRACT: 'Contract',
  INTERNSHIP: 'Internship',
};

export const WORK_MODE_LABELS = {
  ONSITE: 'On-site',
  HYBRID: 'Hybrid',
  REMOTE: 'Remote',
};

export const EXPERIENCE_LEVEL_LABELS = {
  ENTRY: 'Entry Level',
  MID: 'Mid Level',
  SENIOR: 'Senior',
  LEAD: 'Lead / Principal',
};

export const APPLICATION_STATUS_LABELS = {
  APPLIED: 'Applied',
  REVIEWING: 'In Review',
  SHORTLISTED: 'Shortlisted',
  REJECTED: 'Not Selected',
  HIRED: 'Hired',
};

export function formatSalaryRange(min, max) {
  if (min == null && max == null) {
    return 'Competitive compensation';
  }
  const fmt = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  });
  if (min != null && max != null) {
    return `₹${fmt.format(min)} – ₹${fmt.format(max)} / yr`;
  }
  if (min != null) {
    return `From ₹${fmt.format(min)} / yr`;
  }
  return `Up to ₹${fmt.format(max)} / yr`;
}

export function formatDate(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function parseSkills(skillsString) {
  if (!skillsString) return [];
  return skillsString
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

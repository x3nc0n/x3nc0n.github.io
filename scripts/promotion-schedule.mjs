export function isDue(fm, today, { scheduled = false } = {}) {
  const date = fm.linkedin_promote_date?.slice(0, 10);
  const monday = new Date(`${today}T00:00:00Z`).getUTCDay() === 1;

  if (scheduled && monday) return date === today;
  return date ? date <= today : fm.linkedin_promote === 'true';
}

export function parseSlugFilter(value) {
  if (!value || !value.trim()) return null;
  const slugs = value.split(',').map(slug => slug.trim());
  if (slugs.some(slug => !/^[a-zA-Z0-9][a-zA-Z0-9-]*$/.test(slug))) {
    throw new Error('Promotion slugs must be comma-separated post slugs.');
  }
  return new Set(slugs);
}

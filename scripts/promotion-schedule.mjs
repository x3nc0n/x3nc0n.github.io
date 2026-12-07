export function isDue(fm, today, { scheduled = false } = {}) {
  const date = fm.linkedin_promote_date?.slice(0, 10);
  const monday = new Date(`${today}T00:00:00Z`).getUTCDay() === 1;

  if (scheduled && monday) return date === today;
  return date ? date <= today : fm.linkedin_promote === 'true';
}

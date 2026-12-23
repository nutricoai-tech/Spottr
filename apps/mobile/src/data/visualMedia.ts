export const PROGRAM_PHOTOS: Record<string, string> = {
  'tpl-hybrid-bb-run':
    'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=900&q=80',
  'tpl-powerbuilding-5x':
    'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=900&q=80',
  'tpl-pro-lpp-6':
    'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=900&q=80',
  'tpl-upper-lower-4':
    'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=900&q=80',
  'tpl-foundation-3':
    'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=80',
};

export const WORKOUT_PHOTOS = {
  run: 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=900&q=80',
  legs: 'https://images.unsplash.com/photo-1574680096145-d05b474e2155?auto=format&fit=crop&w=900&q=80',
  push: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=900&q=80',
  pull: 'https://images.unsplash.com/photo-1605296867304-46d5465a13f1?auto=format&fit=crop&w=900&q=80',
  fullBody: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=900&q=80',
};

export const MEAL_PHOTOS: Record<string, string> = {
  breakfast: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=700&q=80',
  lunch: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=700&q=80',
  dinner: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=700&q=80',
  snack: 'https://images.unsplash.com/photo-1511690656952-34342bb7c2f2?auto=format&fit=crop&w=700&q=80',
};

export function getProgramPhoto(templateId?: string, programName?: string): string {
  if (templateId && PROGRAM_PHOTOS[templateId]) return PROGRAM_PHOTOS[templateId];
  const lower = (programName || '').toLowerCase();
  if (lower.includes('hybrid') || lower.includes('run')) return PROGRAM_PHOTOS['tpl-hybrid-bb-run'];
  if (lower.includes('powerbuilding')) return PROGRAM_PHOTOS['tpl-powerbuilding-5x'];
  if (lower.includes('lpp') || lower.includes('ppl')) return PROGRAM_PHOTOS['tpl-pro-lpp-6'];
  if (lower.includes('upper')) return PROGRAM_PHOTOS['tpl-upper-lower-4'];
  return PROGRAM_PHOTOS['tpl-foundation-3'];
}

export function getWorkoutPhoto(title?: string): string {
  const lower = (title || '').toLowerCase();
  if (lower.includes('run') || lower.includes('speed') || lower.includes('cardio')) return WORKOUT_PHOTOS.run;
  if (lower.includes('leg') || lower.includes('lower') || lower.includes('squat')) return WORKOUT_PHOTOS.legs;
  if (lower.includes('pull') || lower.includes('back')) return WORKOUT_PHOTOS.pull;
  if (lower.includes('push') || lower.includes('chest') || lower.includes('upper')) return WORKOUT_PHOTOS.push;
  return WORKOUT_PHOTOS.fullBody;
}

export function getMealPhoto(slot?: string): string {
  const key = (slot || 'lunch').toLowerCase();
  return MEAL_PHOTOS[key] ?? MEAL_PHOTOS.lunch;
}

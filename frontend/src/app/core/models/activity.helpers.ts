import { Activity } from './domain.models';

export const ACTIVITY_CATEGORIES = [
  { label: 'Backend', value: 'backend', color: 'emerald' },
  { label: 'Frontend', value: 'frontend', color: 'indigo' },
  { label: 'AI & ML', value: 'ai', color: 'amber' },
  { label: 'DevOps & Cloud', value: 'devops', color: 'amber' },
  { label: 'Cybersecurity', value: 'security', color: 'coral' },
  { label: 'Data & Analytics', value: 'data', color: 'indigo' },
  { label: 'Mobile', value: 'mobile', color: 'emerald' },
] as const;

export const ACTIVITY_LEVELS = [
  { label: 'All Levels', value: 'All Levels' },
  { label: 'Beginner', value: 'Beginner' },
  { label: 'Intermediate', value: 'Intermediate' },
  { label: 'Advanced', value: 'Advanced' },
] as const;

export const ACTIVITY_CURRENCIES = [
  { label: 'USD ($)', value: 'usd' },
  { label: 'EUR (€)', value: 'eur' },
  { label: 'GBP (£)', value: 'gbp' },
] as const;

export const VENUE_PRESETS = [
  {
    name: 'Shoreditch Exchange — London',
    city: 'London',
    venue: 'Shoreditch Exchange, EC2A',
    latitude: 51.5255,
    longitude: -0.0777,
  },
  {
    name: 'SoMa Engineering Commons — SF',
    city: 'San Francisco',
    venue: 'SoMa Engineering Commons, Howard St',
    latitude: 37.7785,
    longitude: -122.395,
  },
  {
    name: 'Flatiron Foundry Auditorium — NYC',
    city: 'New York',
    venue: 'Flatiron Foundry Auditorium, 5th Ave',
    latitude: 40.7411,
    longitude: -73.9897,
  },
  {
    name: 'Factory Mitte Campus — Berlin',
    city: 'Berlin',
    venue: 'Factory Mitte Campus, Rheinsberger Str.',
    latitude: 52.5366,
    longitude: 13.3947,
  },
  {
    name: 'Canal Tech Loft — Amsterdam',
    city: 'Amsterdam',
    venue: 'Canal Tech Loft, Prinsengracht',
    latitude: 52.3676,
    longitude: 4.8842,
  },
  {
    name: 'Shibuya Engineering Studio — Tokyo',
    city: 'Tokyo',
    venue: 'Shibuya Engineering Studio, Dogenzaka',
    latitude: 35.6595,
    longitude: 139.7004,
  },
] as const;

export function formatActivityPrice(price?: number | null, currency?: string | null): string {
  if (!price || price <= 0) return 'Free';
  const code = (currency || 'usd').toLowerCase();
  if (code === 'usd') return `$${price}`;
  if (code === 'eur') return `€${price}`;
  if (code === 'gbp') return `£${price}`;
  return `${price} ${code.toUpperCase()}`;
}

export function getAvailabilityInfo(
  activity: Pick<Activity, 'maxCapacity' | 'attendees' | 'waitlistCount'>,
) {
  const attendeeCount = activity.attendees?.length ?? 0;
  if (!activity.maxCapacity || activity.maxCapacity <= 0) {
    return {
      label: 'Open Spots',
      spotsLeft: null as number | null,
      fillPercent: Math.min(100, attendeeCount * 10),
      isFull: false,
      isLow: false,
    };
  }
  const spotsLeft = Math.max(0, activity.maxCapacity - attendeeCount);
  const fillPercent = Math.min(100, Math.round((attendeeCount / activity.maxCapacity) * 100));
  if (spotsLeft === 0) {
    return {
      label:
        activity.waitlistCount && activity.waitlistCount > 0
          ? `Sold Out · ${activity.waitlistCount} waitlisted`
          : 'Sold Out · Waitlist Open',
      spotsLeft: 0,
      fillPercent: 100,
      isFull: true,
      isLow: false,
    };
  }
  return {
    label: `${spotsLeft} ${spotsLeft === 1 ? 'seat' : 'seats'} left`,
    spotsLeft,
    fillPercent,
    isFull: false,
    isLow: spotsLeft <= 8 || fillPercent >= 80,
  };
}

export function getCategoryImage(category?: string, customImage?: string | null): string {
  if (customImage && (customImage.startsWith('http') || customImage.startsWith('/'))) {
    return customImage;
  }
  const normalized = (category || 'backend').toLowerCase().replace(/\s+/g, '');
  const imageMap: Record<string, string> = {
    backend: 'backend',
    frontend: 'frontend',
    mobile: 'frontend',
    devops: 'devops',
    cloud: 'devops',
    security: 'cybersecurity',
    cybersecurity: 'cybersecurity',
    ai: 'dataanalysis',
    data: 'dataanalysis',
    dataanalysis: 'dataanalysis',
    drinks: 'drinks',
    culture: 'culture',
    film: 'film',
    food: 'food',
    music: 'music',
    travel: 'travel',
  };
  const file = imageMap[normalized] ?? 'backend';
  return `/images/categoryImages/${file}.jpg`;
}

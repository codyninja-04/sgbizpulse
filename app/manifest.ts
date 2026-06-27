import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'SGBizPulse',
    short_name: 'SGBizPulse',
    description:
      'Competitor and market intelligence for Singapore SME owners and founders, with a weekly brief written by Claude.',
    start_url: '/dashboard',
    display: 'standalone',
    background_color: '#0F172A',
    theme_color: '#0F172A',
    icons: [],
  };
}

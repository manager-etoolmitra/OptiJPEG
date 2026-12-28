export const SITE = {
  name: 'OptiJPEG',
  tagline: 'Exact-Size Image Optimizer',
  url: 'https://optijpeg.com',
  email: 'hello@optijpeg.com',
  locale: 'en_IN',
  themeColor: '#0f2342',
  description:
    'Free mobile-first JPEG optimizer to compress photos to exact target sizes like 20 KB, 50 KB, 100 KB, 200 KB, 500 KB, and 1 MB directly in your browser. Zero uploads, EXIF stripped.',
  ogImage: '/og-default.png',
  twitterHandle: '@optijpeg'
} as const;

export const MAIN_NAV = [
  { label: 'Compressor', href: '/' },
  { label: 'Target Sizes', href: '/target-sizes/' },
  { label: '20 KB', href: '/compress-jpeg-to-20kb/' },
  { label: '50 KB', href: '/compress-jpeg-to-50kb/' },
  { label: '100 KB', href: '/compress-jpeg-to-100kb/' },
  { label: 'About', href: '/about/' }
] as const;

export const LEGAL_NAV = [
  { label: 'About Us', href: '/about/' },
  { label: 'Privacy Policy', href: '/privacy-policy/' },
  { label: 'Terms of Use', href: '/terms/' },
  { label: 'Contact', href: '/contact/' }
] as const;

/* =========================================================
   Developer profile — the single place to edit the
   "About the developer" screens.
   ========================================================= */
import photo from '../assets/subhajit.jpg'

export let DEV = {
  name: 'Subhajit Dey',
  photo,
  role: 'BCA student and developer',
  hometown: 'Mankar, West Bengal',
  status: 'Open to internships and freelance work',
  /* Put an address here to show the "Email me" button. */
  email: null,
  github: 'https://github.com/deysubhajit7699',
  about:
    'I am a first-year BCA student at Dr. B.C. Roy Academy. I like building things people actually use, and this routine app is one of them.',
}

export let LINKS = [
  { label: 'LinkedIn', handle: 'Subhajit Dey', href: 'https://www.linkedin.com/in/subhajit-dey-77216823b/' },
  { label: 'Instagram', handle: '@hey_subhajit_234', href: 'https://www.instagram.com/hey_subhajit_234/' },
]

export let EXPERIENCE = [
  { title: 'MERN Stack development', note: 'MongoDB, Express, React, Node.js', icon: 'book' },
  { title: 'Firebase Authentication', note: 'Sign-in and access control', icon: 'person' },
  { title: 'MongoDB Atlas', note: 'Cloud database', icon: 'calendar' },
]

export let ALSO_USING = ['C', 'HTML & CSS', 'JavaScript', 'Python', 'Tailwind', 'Git & GitHub']

export let EDUCATION = [
  { period: '2026 – now', title: 'Bachelor of Computer Applications', place: 'Dr. B.C. Roy Academy' },
  { period: '2026', title: 'Higher Secondary (Class XII)', place: 'Mankar High School' },
  { period: '2024', title: 'Secondary (Class X)', place: 'Mankar High School' },
]

export function setProfile({ profile, links, journey }) {
  DEV = { ...DEV, ...profile }
  LINKS = links
  EXPERIENCE = journey.experience
  ALSO_USING = journey.alsoUsing
  EDUCATION = journey.education
}

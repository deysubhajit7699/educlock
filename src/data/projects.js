import charuHome from '../assets/projects/charu-home.webp'
import charuOrder from '../assets/projects/charu-order.webp'
import charuContact from '../assets/projects/charu-contact.webp'
import lifeToday from '../assets/projects/life-today.webp'
import lifeMoney from '../assets/projects/life-money.webp'
import lifeCalendar from '../assets/projects/life-calendar.webp'
import lifePayments from '../assets/projects/life-payments.webp'
import lifeReminders from '../assets/projects/life-reminders.webp'

export let PROJECTS = [
  {
    id: 'charu',
    name: 'CHARU Pottery Store',
    ad: 'AD · SHOP',
    blurb: 'Handmade clay art, since 2004',
    kind: 'Online store',
    about: 'Handmade clay art from a traditional workshop, since 2004.',
    stack: ['React', 'Express', 'MongoDB', 'Stripe'],
    site: 'www.charupottery.com',
    preview: [charuHome, charuContact],
    screens: [
      { img: charuHome, title: 'Home', note: 'Brand story and shop button' },
      { img: charuOrder, title: 'Made to order', note: 'Custom pieces' },
      { img: charuContact, title: 'Contact', note: 'WhatsApp first' },
    ],
  },
  {
    id: 'lifesync',
    name: 'LifeSync',
    ad: 'AD · PRIVATE APP',
    blurb: 'Tasks, money and reminders for two',
    kind: 'Web and Android app',
    about: 'Tasks, money, calendar and reminders, shared between two people.',
    stack: ['React', 'Firebase Auth', 'MongoDB Atlas', 'Vercel'],
    site: 'lifesync-deyta-loops.vercel.app',
    preview: [lifeToday, lifeMoney],
    screens: [
      { img: lifeToday, title: 'Today', note: 'Day at a glance' },
      { img: lifeMoney, title: 'Money', note: 'Balances and ledger' },
      { img: lifeCalendar, title: 'Calendar', note: 'Month view' },
      { img: lifePayments, title: 'Payments', note: 'Pending and received' },
      { img: lifeReminders, title: 'Reminders', note: 'Shared alerts' },
    ],
  },
  { id: 'educlock', name: 'EduClock', blurb: 'Live class and weekly timetable', kind: 'Web and Android app', about: 'The class routine app you are using: live class, weekly timetable, papers and faculty.', stack: ['React', 'Vite', 'Capacitor'] },
  { id: 'pd-interior', name: 'PD Interior Website', blurb: 'Business site for an interior studio', kind: 'Website', about: 'A business website for an interior studio.' },
  { id: 'nimbus', name: 'Nimbus Demo Website', blurb: 'Landing page practice', kind: 'Website', about: 'A landing page built for practice.' },
]

/* Screenshots are bundled with the app, so they are matched back on by id. */
const PICTURES = Object.fromEntries(PROJECTS.map((p) => [p.id, { preview: p.preview, screens: p.screens }]))

export function setProjects(list) {
  PROJECTS = list.map((p) => ({ ...p, ...PICTURES[p.id] }))
}

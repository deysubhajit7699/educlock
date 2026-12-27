import Icon from '../components/Icon.jsx'
import { COLLEGE, COURSE_LINE } from '../data/routine.js'

export default function Welcome({ onPick }) {
  return (
    <div className="screen welcome">
      <img src="/logo.png" alt="EduClock" className="welcome__logo" />
      <h1>Choose your section</h1>
      <p>Asked once. You can change it later.</p>
      {['A', 'B'].map((s) => (
        <button key={s} className="card welcome__card" onClick={() => onPick(s)}>
          <b>Section {s}</b>
          <strong>Computer Applications</strong>
          <small>{COURSE_LINE}</small>
          <span className="round round--blue">
            <Icon name="chevron" size={20} />
          </span>
        </button>
      ))}
      <footer>{COLLEGE}</footer>
    </div>
  )
}

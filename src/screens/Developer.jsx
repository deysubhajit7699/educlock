import { ALSO_USING, DEV, EDUCATION, EXPERIENCE, LINKS } from '../data/profile.js'
import { PROJECTS } from '../data/projects.js'
import { go } from '../lib/hooks.js'
import Icon from '../components/Icon.jsx'
import { ListRow, NavBar, Segmented } from '../components/ui.jsx'
import DevTools, { PANEL_TITLES } from './DevTools.jsx'

function Bar({ title, onBack, onSettings }) {
  return (
    <NavBar
      pinned
      title={title}
      left={
        <button className="round glass" onClick={onBack} aria-label="Back">
          <Icon name="back" size={20} />
        </button>
      }
      right={
        <button className="round glass" onClick={onSettings} aria-label="Settings">
          <Icon name="dots" size={20} />
        </button>
      }
    />
  )
}

function About() {
  return (
    <>
      <div className="profile">
        <img src={DEV.photo} alt={DEV.name} />
        <h1>{DEV.name}</h1>
        <p>
          {DEV.role}
          <br />
          {DEV.hometown}
        </p>
        <span className="status">
          <i className="dot" /> {DEV.status}
        </span>
      </div>
      <div className="actions">
        {DEV.email && (
          <a className="button" href={`mailto:${DEV.email}`}>
            Email me
          </a>
        )}
        {DEV.github && (
          <a className={`button ${DEV.email ? 'button--outline' : ''}`} href={DEV.github} target="_blank" rel="noreferrer noopener">
            GitHub
          </a>
        )}
      </div>
      <h2 className="heading">About</h2>
      <p className="card prose">{DEV.about}</p>
      <h2 className="heading">Find me</h2>
      <div className="card list">
        {LINKS.map((l) => (
          <ListRow key={l.label} icon="person" title={l.label} note={l.handle} href={l.href} />
        ))}
      </div>
      <div className="card list">
        <ListRow icon="lock" title="Developer login" note="For the app owner" onClick={() => go('developer/tools')} />
      </div>
    </>
  )
}

function Projects() {
  const ads = PROJECTS.filter((p) => p.preview)
  const rest = PROJECTS.filter((p) => !p.preview)
  return (
    <>
      {ads.map((p) => (
        <button key={p.id} className="ad" onClick={() => go(`developer/projects/${p.id}`)}>
          <span className="ad__text">
            <em>{p.ad}</em>
            <strong>{p.name}</strong>
            <small>{p.blurb}</small>
            <span className="ad__site">{p.site}</span>
          </span>
          <span className="ad__phones" aria-hidden="true">
            {p.preview.map((src) => (
              <img key={src} src={src} alt="" />
            ))}
          </span>
        </button>
      ))}
      <div className="card list">
        {rest.map((p) => (
          <ListRow key={p.id} title={p.name} note={p.blurb} onClick={() => go(`developer/projects/${p.id}`)} />
        ))}
      </div>
    </>
  )
}

function Journey() {
  return (
    <>
      <h2 className="heading">Experience</h2>
      <div className="card list">
        {EXPERIENCE.map((e) => (
          <ListRow key={e.title} icon={e.icon} title={e.title} note={e.note} />
        ))}
      </div>
      <h2 className="heading">Also using</h2>
      <div className="chips">
        {ALSO_USING.map((s) => (
          <span key={s}>{s}</span>
        ))}
      </div>
      <h2 className="heading">Education</h2>
      <ol className="card timeline">
        {EDUCATION.map((e) => (
          <li key={e.title}>
            <span>{e.period}</span>
            <strong>{e.title}</strong>
            <small>{e.place}</small>
          </li>
        ))}
      </ol>
    </>
  )
}

function Review({ project }) {
  return (
    <article className="review">
      <header className="review__head">
        <em>Project review · {project.kind}</em>
        <h1>{project.name}</h1>
        <p>{project.about}</p>
        {project.stack && (
          <div className="review__stack">
            {project.stack.map((s) => (
              <span key={s}>{s}</span>
            ))}
          </div>
        )}
        {project.site && (
          <a className="ad__site" href={`https://${project.site}`} target="_blank" rel="noreferrer noopener">
            {project.site}
          </a>
        )}
      </header>
      {project.screens && (
        <div className="shots">
          {project.screens.map((s) => (
            <figure key={s.title}>
              <img src={s.img} alt={`${project.name}: ${s.title}`} />
              <figcaption>
                <b>{s.title}</b>
                {s.note}
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </article>
  )
}

export default function Developer({ route, onBack, onSettings }) {
  const [, tab = 'about', id] = route.split('/')
  const project = PROJECTS.find((p) => p.id === id)

  if (project && tab === 'projects') {
    return (
      <>
        <Bar title="Review" onBack={() => go('developer/projects')} onSettings={onSettings} />
        <Review project={project} />
      </>
    )
  }

  if (tab === 'tools') {
    return (
      <>
        <Bar title={PANEL_TITLES[id] ?? 'Developer panel'} onBack={() => go(id ? 'developer/tools' : 'developer')} onSettings={onSettings} />
        <DevTools page={id} />
      </>
    )
  }

  return (
    <>
      <Bar title="Developer" onBack={onBack} onSettings={onSettings} />
      <Segmented
        label="Developer pages"
        value={tab}
        onChange={(t) => go(`developer/${t}`)}
        options={[['about', 'About'], ['projects', 'Projects'], ['journey', 'Journey']]}
      />
      <div className="pane" key={tab}>
        {tab === 'projects' ? <Projects /> : tab === 'journey' ? <Journey /> : <About />}
      </div>
    </>
  )
}

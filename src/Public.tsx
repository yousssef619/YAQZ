import { useState, type ReactNode, type FormEvent } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { Field, Icon, Logo, Status } from './ui'
import copy from './copy.json'
import coach from './assets/coach.png'
import owl from './assets/owl.png'
import dashcam from './assets/dashcam.png'
import privacy from './assets/privacy.svg'
import terms from './assets/terms.svg'
import arm from './assets/arm.svg'
import './public.css'

const links = [
  ['/', 'Home'],
  ['/about', 'About Us'],
  ['/how-it-works', 'How It Works'],
  ['/features', 'Features'],
  ['/contact', 'Contact Us'],
  ['/faq', 'FAQ'],
]
const legalLinks = (
  <>
    <Link to="/privacy">Privacy Policy</Link>
    <Link to="/terms">Terms and Conditions</Link>
  </>
)
const copyright = '© 2026 YAQZ Transportation Safety System.'
export function SiteHeader({ children }: { children?: ReactNode }) {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const contact = pathname === '/contact'
  return (
    <header className="siteHeader">
      <div className="bound between">
        <Logo />
        {children || (
          <>
            <nav
              aria-label="Primary navigation"
              className={'navlinks row g24 ' + (open ? 'open' : '')}
              onClick={() => setOpen(false)}
            >
              {links.map(([path, name]) => (
                <NavLink key={path} to={path}>
                  {name}
                </NavLink>
              ))}
            </nav>
            <div className="row">
              <Link to="/login" className="outline">
                Login
              </Link>
              <Link to={contact ? '/activate' : '/contact'} className="btn">
                {contact ? 'Activate Code' : 'Get Started'}
              </Link>
              <button
                aria-label={open ? 'Close menu' : 'Open menu'}
                aria-expanded={open}
                className="menu"
                onClick={() => setOpen(!open)}
              >
                {open ? <X /> : <Menu />}
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  )
}
function Footer({ home, legal, short }: { home?: boolean; legal?: string; short?: boolean }) {
  return home ? (
    <footer className="homeFoot small">
      <div className="bound grid c4 g32">
        <div>
          <div className="footerSpace" />
          <div>
            Intelligent driver behavior monitoring and safety alerting for passenger transportation
            fleets.
          </div>
        </div>
        <div>
          <strong>Platform</strong>
          {links.slice(0, 4).map(([path, name]) => (
            <Link key={path} to={path}>
              {name}
            </Link>
          ))}
        </div>
        <div>
          <strong>Access &amp; Support</strong>
          <Link to="/contact">Contact Us</Link>
          <Link to="/faq">FAQ</Link>
          <Link to="/activate">Activate Company Account</Link>
          <Link to="/login">Company Login</Link>
        </div>
        <div>
          <strong>Contact &amp; Legal</strong>
          <div>Email: {copy.contact[7]}</div>
          <Link to="/contact" className="accent">
            WhatsApp Administration Desk
          </Link>
          {legalLinks}
        </div>
      </div>
      <div className="rights center">{copyright} All rights reserved.</div>
    </footer>
  ) : (
    <footer className={'small ' + (legal ? 'legalFoot' : '')}>
      <div className="outer between">
        <span>{copyright}</span>
        <div className="row g24 wrap">
          {legal ? (
            <Link className="accent" to={legal === 'privacy' ? '/terms' : '/privacy'}>
              {legal === 'privacy' ? 'Terms and Conditions' : 'Privacy Policy'}
            </Link>
          ) : (
            <>
              {legalLinks}
              {!short && (
                <Link to="/contact" className="accent">
                  Contact Us
                </Link>
              )}
            </>
          )}
        </div>
      </div>
    </footer>
  )
}
function Cards({ why = false }: { why?: boolean }) {
  return (
    <div className="grid c2">
      {(why ? copy.why : copy.features).map(([title, description], i) => (
        <article key={title} className={'stack ' + (why ? 'plain g16' : 'panel g8')}>
          <span className="tile">
            <Icon name={(why ? 'why' : 'feature') + (i + 1)} />
          </span>
          <h3>{title}</h3>
          <p>{description}</p>
        </article>
      ))}
    </div>
  )
}
function Intro({ data }: { data: string[] }) {
  return (
    <div className="stack g8">
      <span className="label">{data[0]}</span>
      <h1>{data[1]}</h1>
      <p className="lead">{data[2]}</p>
    </div>
  )
}
function Home() {
  return (
    <main className="home">
      <section className="hero brand">
        <div className="bound grid c2 g32">
          <div className="stack heroCopy">
            <span className="eyebrow row">
              <i />
              {copy.hero[0]}
            </span>
            <h1>
              Making Every <br />
              Journey Safer
            </h1>
            <p className="lead">{copy.hero[2]}</p>
            <div className="row g16 actions">
              <Link className="btn big" to="/contact">
                Get Started <Icon name="arrow" />
              </Link>
              <Link className="discover" to="/about">
                Discover YAQZ
              </Link>
            </div>
            <Link to="/activate" className="divider row g4 accent label">
              {copy.hero[5]} <Icon name="next" />
            </Link>
          </div>
          <figure>
            <img className="coach" src={coach} alt="YAQZ monitoring a driver in a bus cabin" />
            <figcaption className="between">
              <span className="row small">
                <Icon name="camera" css="accent" />
                Onboard Computer Vision &amp; Driver Alerting
              </span>
              <span>Passenger Fleet Ready</span>
            </figcaption>
          </figure>
        </div>
      </section>
      <section className="intro">
        <div className="bound split sectionPad">
          <div className="center">
            <h2>Introducing YAQZ</h2>
            <img width="89" height="90" src={owl} alt="" />
          </div>
          <div className="stack g16">
            <p className="lead">{copy.intro[0]}</p>
            <p>{copy.intro[1]}</p>
          </div>
        </div>
      </section>
      <section className="bound brand sectionPad why stack g32">
        <div className="stack g8">
          <h2>{copy.whyIntro[0]}</h2>
          <p className="lead">{copy.whyIntro[1]}</p>
        </div>
        <Cards why />
      </section>
      <section className="preview">
        <div className="bound sectionPad stack g32">
          <div className="between">
            <div className="stack g4">
              <h2>How YAQZ Works</h2>
              <p className="lead">
                From onboard capture to authorized company review in five structured stages.
              </p>
            </div>
            <Link to="/how-it-works" className="textLink">
              Explore Technical Flow <Icon name="arrow" />
            </Link>
          </div>
          <div className="grid c5 g16">
            {copy.steps.map(([label, name, description], index) => (
              <Link
                to={'/how-it-works?stage=' + (index + 1)}
                className="panel stack g8"
                key={label}
              >
                <span className="mono brown">{label}</span>
                <h3 className="minor">{name}</h3>
                <p className="small">{description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="cta">
        <div className="bound sectionPad between">
          <div className="stack g8">
            <h2>Ready to Improve Your Fleet Safety?</h2>
            <div className="lead">
              Connect with the YAQZ administration team to discuss onboarding your passenger
              transportation company.
            </div>
          </div>
          <Link className="btn big light" to="/contact">
            Contact Our Team <Icon name="arrow" />
          </Link>
        </div>
      </section>
    </main>
  )
}
function About() {
  return (
    <main>
      <section className="sunrise">
        <div className="bound sectionPad stack g8">
          <span>About YAQZ</span>
          <h1>
            Built for Safer Passenger <br />
            Transportation
          </h1>
        </div>
      </section>
      <section className="story">
        <div className="bound sectionPad grid c2 g32">
          {[0, 2].map((i) => (
            <article key={i} className="stack g8">
              <h2 className="medium">{copy.about[i]}</h2>
              <p>{copy.about[i + 1]}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="mission">
        <div className="bound sectionPad stack g32">
          <div className="grid c2">
            {copy.mission.map(([title, text], i) => (
              <article className="plain pad32 stack g8" key={title}>
                <Icon name={i ? 'vision' : 'mission'} css="accent" />
                <h2 className="sub">{title}</h2>
                <p>{text}</p>
              </article>
            ))}
          </div>
          <div className="stack g16">
            <h2 className="medium">Our Values</h2>
            <div className="grid c3">
              {copy.values.map(([title, text]) => (
                <article className="plain stack g4" key={title}>
                  <h3 className="minor">{title}</h3>
                  <p>{text}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
const details = [
  copy.stageOne.slice(1),
  [
    'Computer Vision Analyzes the Input',
    'The onboard system processes available frames and sensor readings. If an input is interrupted, monitoring can flag the missing signal.',
  ],
  [
    'Unsafe Behavior Is Detected',
    'The system checks for signs of drowsiness, phone use, distraction and hands off the wheel. It records the event type and time.',
  ],
  [
    'The Driver Receives a Warning',
    'A cabin device delivers an audible or visual alert to the driver. The driver can respond without opening the company portal.',
  ],
  [
    'Company Personnel Review the Record',
    'Authorized staff can review the event, related driver, bus and trip, then record follow-up actions as needed.',
  ],
]
function How() {
  const step = Number(new URLSearchParams(useLocation().search).get('stage'))
  const [active, setActive] = useState(
    Number.isInteger(step) && step >= 1 && step <= 5 ? step - 1 : 0,
  )
  return (
    <main className="sky">
      <section className="how brand">
        <div className="bound sectionPad split">
          <Intro data={copy.how} />
          <img src={dashcam} alt="Cabin monitoring unit inside a bus" />
        </div>
      </section>
      <section className="pipeline sectionPad stack g32">
        <div className="between">
          <h2 className="medium">Interactive 5-Stage Safety Pipeline</h2>
          <button className="btn" onClick={() => setActive((active + 1) % 5)}>
            <Icon name="step" />
            Step Through Flow
          </button>
        </div>
        <div className="grid c5 g16">
          {copy.stages.map(([tag, title, summary], i) => (
            <button
              key={tag}
              aria-pressed={active === i}
              className="panel stack g8"
              onClick={() => setActive(i)}
            >
              <span className="tile">
                <Icon name={'stage' + (i + 1)} />
              </span>
              <span className="mono">{tag}</span>
              <span className="minor">{title}</span>
              <span className="small muted">{summary}</span>
            </button>
          ))}
        </div>
        <article className="panel pad32 between">
          <div className="stack g4" aria-live="polite">
            <div className="label brown">
              Stage {active + 1} of 5 — {copy.stages[active][0].split(' · ')[1]}
            </div>
            <h3 className="sub">{details[active][0]}</h3>
            <p>{details[active][1]}</p>
          </div>
          <Link className="btn dark wide" to="/features">
            View All Features
          </Link>
        </article>
      </section>
    </main>
  )
}
function Features() {
  return (
    <main className="sky">
      <section className="featureHead brand">
        <div className="outer">
          <Intro data={copy.featureIntro} />
        </div>
      </section>
      <section className="bound sectionPad">
        <Cards />
      </section>
    </main>
  )
}
function Contact() {
  const c = copy.contact
  const [notice, setNotice] = useState('')
  const [draft, setDraft] = useState('')
  const [message, setMessage] = useState(false)
  const phone = import.meta.env.VITE_WHATSAPP_NUMBER?.replace(/\D/g, '')
  const email = import.meta.env.VITE_CONTACT_EMAIL
  const whatsapp = c[5].split('"')[1]
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const body = [
      'Company: ' + data.get('company'),
      'Name: ' + data.get('name'),
      'Email: ' + data.get('email'),
      '',
      data.get('message'),
    ].join('\n')
    if (email) {
      window.location.href =
        'mailto:' + email + '?subject=YAQZ%20inquiry&body=' + encodeURIComponent(body)
      setNotice('Complete your inquiry in your email app.')
    } else {
      setDraft(body)
      setNotice(
        'Demo only. No email address is configured. Your inquiry is ready to copy and has not been sent.',
      )
    }
  }
  return (
    <main className="sky contact">
      <div className="bound sectionPad split">
        <section className="stack">
          <Intro data={c} />
          <div className="brand pad32 stack g16">
            <div className="row">
              <span className="tile">
                <Icon name="chat" />
              </span>
              <div>
                <h2 className="minor">{c[3]}</h2>
                <div className="small">{c[4]}</div>
              </div>
            </div>
            <div className="small">{c[5]}</div>
            {phone ? (
              <a
                className="btn big"
                target="_blank"
                rel="noreferrer"
                href={'https://wa.me/' + phone + '?text=' + encodeURIComponent(whatsapp)}
              >
                <Icon name="message" />
                {c[6]}
              </a>
            ) : (
              <button className="btn big" onClick={() => setMessage(!message)}>
                <Icon name="message" />
                {c[6]}
              </button>
            )}
            {message && (
              <div role="status" className="small">
                No WhatsApp number has been configured.{' '}
                <a
                  className="accent"
                  href={'https://wa.me/?text=' + encodeURIComponent(whatsapp)}
                  target="_blank"
                  rel="noreferrer"
                >
                  Choose a WhatsApp contact
                </a>
              </div>
            )}
          </div>
          <div className="plain stack g8">
            <span className="row">
              <Icon name="email" css="accent" />
              {email || c[7]}
            </span>
            <span className="row">
              <Icon name="pin" css="accent" />
              {c[8]}
            </span>
          </div>
        </section>
        <section className="panel pad32">
          <h2 className="sub">Send an Inquiry</h2>
          <p>Prefer email? Leave your company details and our team will follow up.</p>
          <form className="stack g16" onSubmit={submit}>
            <div className="grid c2 g16">
              <Field
                label="Company Name *"
                name="company"
                required
                pattern=".*\S.*"
                placeholder="e.g., Nile Delta Coaches"
              />
              <Field
                label="Your Name *"
                name="name"
                required
                pattern=".*\S.*"
                placeholder="Full name"
              />
            </div>
            <Field
              label="Official Email *"
              type="email"
              name="email"
              required
              placeholder="name@company-placeholder.com"
            />
            <div className="field">
              <label htmlFor="message">Message</label>
              <textarea
                id="message"
                name="message"
                placeholder="Tell us about your passenger bus fleet and goals..."
              />
            </div>
            <div>
              <button className="btn dark wide">Submit Inquiry</button>
            </div>
            <Status>{notice}</Status>
            {draft && (
              <textarea
                readOnly
                value={draft}
                aria-label="Inquiry draft"
                onFocus={(e) => e.target.select()}
              />
            )}
          </form>
        </section>
      </div>
    </main>
  )
}
const answers = [
  copy.faq[3],
  details[1][1],
  copy.features[0][1],
  copy.features[1][1],
  'Contact the YAQZ team to discuss the size of your fleet. Once you receive your code, use Activate Company Account to register your company and its administrator.',
  'Authorized company managers, operations managers and IT administrators can review records for their company. Each role has different access.',
]
function FAQ() {
  const [open, setOpen] = useState(0)
  return (
    <main className="sky faq">
      <section className="bound sectionPad stack g32">
        <Intro data={copy.faq.slice(0, 2)} />
        <div className="stack g12">
          {[copy.faq[2], ...copy.faq.slice(4)].map((q, i) => (
            <article key={q} className="panel">
              <h2 className="minor">
                <button
                  className="between full"
                  aria-expanded={open === i}
                  aria-controls={'answer' + i}
                  onClick={() => setOpen(open === i ? -1 : i)}
                >
                  {q}
                  <Icon name="down" css="accent" />
                </button>
              </h2>
              <p hidden={open !== i} id={'answer' + i}>
                {answers[i]}
              </p>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}
function Legal({ policy }: { policy: boolean }) {
  const data = policy ? copy.privacy : copy.terms
  return (
    <main className="legal sky sectionPad">
      <div className={policy ? 'policy' : 'terms'}>
        <article className="panel stack">
          <div className="stack g4">
            <span className="label brown">{data[0]}</span>
            <h1>{data[1]}</h1>
            <small>{data[2]}</small>
          </div>
          {[3, 5, 7].map((i) => (
            <section key={i} className="stack g4">
              <h2 className="heading">{data[i]}</h2>
              <p>{data[i + 1]}</p>
            </section>
          ))}
        </article>
        <img src={policy ? privacy : terms} alt="" />
        {!policy && <img className="arm" src={arm} alt="" />}
      </div>
    </main>
  )
}
export function Public() {
  const path = useLocation().pathname.slice(1)
  const pages: Record<string, ReactNode> = {
    '': <Home />,
    about: <About />,
    'how-it-works': <How />,
    features: <Features />,
    contact: <Contact />,
    faq: <FAQ />,
    privacy: <Legal policy />,
    terms: <Legal policy={false} />,
  }
  const legal = ['privacy', 'terms'].includes(path)
  return (
    <div className="site">
      <SiteHeader>
        {legal && (
          <Link to="/" className="row muted">
            <strong>Return to Website</strong>
            <Icon name="arrow" />
          </Link>
        )}
      </SiteHeader>
      {pages[path]}
      <Footer
        home={!path}
        short={['faq', 'contact'].includes(path)}
        legal={legal ? path : undefined}
      />
    </div>
  )
}

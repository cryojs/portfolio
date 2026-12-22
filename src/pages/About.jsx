import { Fragment } from 'react'
import { ChevronsRight } from 'lucide-react'
import { aboutCopy, photographs } from '../data/editorial'
import { education, experience, profile, projects } from '../data/portfolio'
import { LinkBadge, NextPage, PageIntro, PhotoGallery, Star } from '../components/Editorial'
import BobaEmblem from '../components/BobaEmblem'
import MusicPreview from '../components/MusicPreview'

function CompanyChip({ item, index }) {
  return (
    <LinkBadge
      href={item.website}
      external
      image={item.logo}
      className={`link-badge-company link-badge-company-${index}`}
    >
      {item.company}
    </LinkBadge>
  )
}

export default function About({ headingRef }) {
  return (
    <div className="inner-page about-page">
      <PageIntro headingRef={headingRef} lines={['computer science @ uwaterloo.', 'combining code with curiosity']}>
        <span className="intro-greeting">hi! i’m</span>
        jason
        <br />
        sun
        <span className="page-emblem sun-emblem" aria-hidden="true">
          <Star brand />
        </span>
      </PageIntro>

      <div className="about-hero-grid">
        <figure className="about-portrait">
          <PhotoGallery photos={photographs} />
        </figure>

        <section className="about-current about-section" id="currently">
          <span className="section-kicker">currently:</span>
          <ul className="bullet-list about-current-list">
            <li>
              studying computer science at{' '}
              <LinkBadge
                brand="waterloo"
                href="https://uwaterloo.ca/"
                external
                className="link-badge-waterloo"
              >
                the University of Waterloo
              </LinkBadge>
            </li>
            <li>
              turning inspiration into ideas into working{' '}
              <a className="page-chip" href="/projects">
                projects
                <ChevronsRight size={15} strokeWidth={2.4} aria-hidden="true" />
              </a>
            </li>
            <li>
              elsewhere:{' '}
              <LinkBadge
                brand="github"
                href={profile.links.github}
                external
              >
                GitHub
              </LinkBadge>{' '}
              <LinkBadge
                brand="linkedin"
                href={profile.links.linkedin}
                external
              >
                LinkedIn
              </LinkBadge>
            </li>
          </ul>
        </section>
      </div>

      <section className="about-projects about-section" id="projects">
        <span className="section-kicker">projects:</span>
        <div className="project-picks">
          {projects.map((item) => (
            <a className="project-pick" href={`/projects/${item.id}`} key={item.id}>
              <span className="project-pick-media">
                <img src={item.media.image || item.media.gameplay} alt="" decoding="async" />
              </span>
              <h3>{item.title}</h3>
              <p>{item.summary}</p>
            </a>
          ))}
        </div>
      </section>

      <section className="about-previous about-section" id="experience">
        <div className="about-section-heading">
          <span className="section-kicker">previously:</span>
        </div>
        <div className="about-experience-list">
          <article className="about-experience-item" key="posty">
            <span className="about-experience-mark" aria-hidden="true">•</span>
            <p className="about-experience-line">
              built{' '}
              <LinkBadge brand="posty" href="/projects/posty">
                Posty
              </LinkBadge>
              , a voice-controlled delivery robot that won 1st place and $6K at Terminal X26
            </p>
          </article>
          <article className="about-experience-item" key="governor-general">
            <span className="about-experience-mark" aria-hidden="true">•</span>
            <p className="about-experience-line">won the Governor General&apos;s Academic Medal from my high school</p>
          </article>
          {experience.map((item, index) => (
            <Fragment key={item.id}>
              <article className="about-experience-item">
                <span className="about-experience-mark" aria-hidden="true">
                  •
                </span>
                  <p className="about-experience-line">
                    {item.id === 'career-education-council' && (
                    <>built and designed iOS apps at <CompanyChip item={item} index={index} /></>
                  )}
                  {item.id === 'usaco-guide' && (
                    <>merged 6 pull requests adding python solutions and quizzes to <CompanyChip item={item} index={index} /></>
                  )}
                  {item.id === 'stephen-lewis' && (
                    <>
                      led the CS and math clubs at <CompanyChip item={item} index={index} />, and open-sourced our{' '}
                      <LinkBadge brand={item.repo.brand} href={item.repo.href} external>
                        {item.repo.label}
                      </LinkBadge>
                    </>
                  )}
                </p>
              </article>
              {item.id === 'career-education-council' && (
                <article className="about-experience-item" key="competitive-programming">
                  <span className="about-experience-mark" aria-hidden="true">•</span>
                  <p className="about-experience-line">
                    solved 900+ competitive programming problems on{' '}
                    <LinkBadge
                      brand="dmoj"
                      href={profile.links.dmoj}
                      external
                    >
                      DMOJ
                    </LinkBadge>, practiced on{' '}
                    <LinkBadge
                      brand="leetcode"
                      href={profile.links.leetcode}
                      external
                    >
                      LeetCode
                    </LinkBadge>, earned Honor Roll in CCC Senior 2026, and got a perfect score in CCC Junior 2024
                  </p>
                </article>
              )}
            </Fragment>
          ))}
        </div>
      </section>

      <div className="about-lower-grid">
        <section className="about-section about-next" id="next">
          <span className="section-kicker">next:</span>
          <ul className="bullet-list">
            {aboutCopy.next.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="about-section about-outside" id="outside">
          <span className="section-kicker">interests:</span>
          <ul className="bullet-list">
            <li>
              philosophy, photography{' '}
              <LinkBadge brand="instagram" href={profile.links.instagram} external>
                @cryojs
              </LinkBadge>
              , and reading
            </li>
            <li>cats and chocolate</li>
            <li>currently listening to <MusicPreview /> by quadeca</li>
          </ul>
        </section>
        <div className="about-boba">
          <BobaEmblem />
        </div>
      </div>

      <div className="about-info-grid">
        <section className="about-info-card" id="education">
          <span className="section-kicker">education:</span>
          <h2>{education.school}</h2>
        </section>
        <div className="education-details">
          <p className="education-degree">
            {education.degree.split(', ')[0]},{' '}
            <span className="education-coop">{education.degree.split(', ')[1]}</span>
          </p>
          <p className="education-dates">expected 2030</p>
        </div>
      </div>

      <NextPage href="/work" name="work" silhouette="bear" />
    </div>
  )
}

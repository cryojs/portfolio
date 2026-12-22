import { chapters, pathFor } from '../data/chapters'
import { NextPage, PageIntro } from '../components/Editorial'

export default function NotFound({ headingRef }) {
  return (
    <div className="inner-page notfound-page">
      <PageIntro headingRef={headingRef}>
        lost in
        <br />
        <em>orbit</em>
      </PageIntro>
      <section className="notfound-body">
        <span className="section-kicker">nothing here:</span>
        <p>
          the page at <code>{window.location.pathname}</code> doesn’t exist, or it moved.
        </p>
        <ul className="bullet-list">
          {chapters.map((item) => (
            <li key={item.id}>
              <a href={pathFor(item.id)}>{item.label}</a> · {item.subtitle.toLowerCase()}
            </li>
          ))}
        </ul>
      </section>
      <NextPage href="/" name="about" kicker="go to:" pull={false} silhouette="bear">
        back to the start
      </NextPage>
    </div>
  )
}

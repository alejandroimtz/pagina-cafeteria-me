import { LogoMark } from '../components/ui/LogoMark'
import { SectionHeading } from '../components/ui/SectionHeading'
import { about } from '../data/about'

const romanNumerals = ['I', 'II', 'III', 'IV', 'V']

export function About() {
  return (
    <section id="nosotros" aria-labelledby="nosotros-titulo" className="py-16 md:py-24">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 md:grid-cols-[1.2fr_1fr] md:gap-16 md:px-8">
        {/* ---------- Historia ---------- */}
        <div>
          <SectionHeading eyebrow="Sala II · Nosotros" title={about.title} id="nosotros-titulo" />

          <div className="mt-6 max-w-prose space-y-4 text-lg leading-relaxed">
            {about.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          {/* Frase destacada. <blockquote> = cita; la comilla es decorativa */}
          <blockquote className="relative mt-10 max-w-md border-y border-line py-6 pl-10">
            <span
              aria-hidden="true"
              className="absolute top-2 left-0 font-display text-6xl leading-none text-accent/40"
            >
              “
            </span>
            <p className="font-display text-2xl text-heading italic">{about.quote}</p>
          </blockquote>
        </div>

        {/* ---------- Placa de la galería ---------- */}
        <aside
          aria-label="Lo que nos hace especiales"
          className="self-start bg-inverse p-8 text-on-inverse shadow-frame md:p-10"
        >
          <LogoMark className="h-10 w-auto" />

          <ol className="mt-8 space-y-7">
            {about.highlights.map((highlight, index) => (
              <li key={highlight.title} className="flex gap-4">
                <span
                  aria-hidden="true"
                  className="w-8 shrink-0 font-display text-xl text-on-inverse-muted italic"
                >
                  {romanNumerals[index]}
                </span>
                <div>
                  <h3 className="font-display text-xl font-semibold text-on-inverse">{highlight.title}</h3>
                  <p className="mt-1 text-on-inverse-soft">{highlight.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </section>
  )
}

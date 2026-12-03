import { ButtonLink } from '../components/ui/ButtonLink'
import { MapEmbed } from '../components/ui/MapEmbed'
import { OpenStatus } from '../components/ui/OpenStatus'
import { ScheduleList } from '../components/ui/ScheduleList'
import { SectionHeading } from '../components/ui/SectionHeading'
import { FacebookIcon, InstagramIcon } from '../components/ui/SocialIcons'
import { business } from '../data/business'
import { directionsUrl, embedUrl } from '../lib/maps'
import type { Branch } from '../types/business'
import type { ReactNode } from 'react'

function SocialIconLink({ href, label, children }: { href: string; label: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${label} (se abre en una pestaña nueva)`}
      className="inline-flex size-12 items-center justify-center rounded-full border-2 border-burgundy text-burgundy transition-colors hover:bg-burgundy hover:text-cream"
    >
      {children}
    </a>
  )
}

export function Location() {
  return (
    <section id="ubicacion" aria-labelledby="ubicacion-titulo" className="py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <SectionHeading eyebrow="Sala IV · Visítanos" title="Dos casas en el Centro" id="ubicacion-titulo">
          <p>Elige la sucursal que te quede más cerca. Las dos están a unas cuadras del Parque Juárez.</p>
        </SectionHeading>

        <div className="mt-10 grid gap-8 md:grid-cols-2 md:gap-10">
          {business.branches.map((branch) => (
            <BranchCard key={branch.id} branch={branch} />
          ))}
        </div>
      </div>
    </section>
  )
}

function BranchCard({ branch }: { branch: Branch }) {
  const { address, hours } = branch
  const headingId = `sucursal-${branch.id}`

  return (
    <article aria-labelledby={headingId} className="flex flex-col bg-cream-ivory p-5 shadow-frame ring-1 ring-cream-dark md:p-7">
      <p className="text-xs font-medium tracking-[0.2em] text-wine uppercase">Sucursal</p>
      <h3 id={headingId} className="mt-1 text-3xl font-semibold">
        {branch.name}
      </h3>

      <div className="mt-4">
        <OpenStatus hours={hours} />
      </div>

      {/* <dl>: pares "término -> valor" (Dirección -> ..., Horario -> ...) */}
      <dl className="mt-6 space-y-4">
        <div>
          <dt className="text-sm font-semibold text-burgundy">Dirección</dt>
          <dd className="mt-1">
            <address className="leading-relaxed not-italic">
              {address.street}
              <br />
              {address.neighborhood}, {address.postalCode} {address.city}
            </address>
          </dd>
        </div>
        <div>
          <dt className="text-sm font-semibold text-burgundy">Horario</dt>
          <dd className="mt-1">
            <ScheduleList schedule={hours.schedule} className="space-y-1" />
          </dd>
        </div>
      </dl>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <ButtonLink href={directionsUrl(branch)} external>
          Cómo llegar<span className="sr-only"> a {branch.mapsName}</span>
        </ButtonLink>
        {/* Botones de solo ícono: el nombre accesible va en aria-label */}
        <SocialIconLink href={branch.instagram} label={`Instagram de ${branch.mapsName}`}>
          <InstagramIcon className="size-5" />
        </SocialIconLink>
        <SocialIconLink href={branch.facebook} label={`Facebook de ${branch.mapsName}`}>
          <FacebookIcon className="size-5" />
        </SocialIconLink>
      </div>

      {/* mt-auto empuja el mapa al fondo: las dos tarjetas quedan alineadas */}
      <div className="mt-auto pt-6">
        <div className="bg-cream p-1.5 ring-1 ring-cream-dark">
          <MapEmbed src={embedUrl(branch)} title={`Mapa de ${branch.mapsName}`} />
        </div>
      </div>
    </article>
  )
}

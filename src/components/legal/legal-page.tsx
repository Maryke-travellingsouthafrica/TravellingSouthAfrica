import { Translatable } from '@/components/translatable';

/**
 * Building blocks for the long text pages (Privacy Policy, Terms & Conditions, PAIA Manual,
 * About). Same look as /business-listing-terms, with a comfortable line height for long reading.
 */

const LINK = 'font-medium text-primary hover:underline [overflow-wrap:anywhere]';

export function LegalPage({
  title,
  subtitle,
  lastUpdated = true,
  children,
}: {
  title: string;
  subtitle?: React.ReactNode;
  /** Show "Last updated: December 2026". The legal documents do; the About page doesn't. */
  lastUpdated?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="container mx-auto px-4 py-8">
      <article className="mx-auto max-w-3xl">
        <h1 className="font-headline text-4xl font-bold text-primary [overflow-wrap:anywhere]">
          <Translatable text={title} />
        </h1>
        {subtitle}
        {lastUpdated && (
          <p className="mt-4 text-sm text-muted-foreground">
            <Translatable text="Last updated: December 2026" />
          </p>
        )}
        <div className="mt-10 space-y-10">{children}</div>
      </article>
    </div>
  );
}

/** A subtitle line under the page title. */
export function Subtitle({ children }: { children: string }) {
  return (
    <p className="mt-2 text-lg text-muted-foreground">
      <Translatable text={children} />
    </p>
  );
}

/** A numbered section (h2). `id` makes it linkable, e.g. /about#our-story. */
export function Section({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-28">
      <h2 className="mb-3 font-headline text-2xl font-bold">
        <Translatable text={title} />
      </h2>
      <div className="space-y-4 leading-7 text-muted-foreground">{children}</div>
    </section>
  );
}

/** A sub-section (h3) inside a Section. */
export function SubSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-4 pt-2">
      <h3 className="font-headline text-lg font-semibold text-foreground">
        <Translatable text={title} />
      </h3>
      {children}
    </div>
  );
}

export function P({ children }: { children: string }) {
  return (
    <p>
      <Translatable text={children} />
    </p>
  );
}

export function List({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-1 pl-6">
      {items.map((item) => (
        <li key={item}>
          <Translatable text={item} />
        </li>
      ))}
    </ul>
  );
}

/** "Label: value" lines, such as contact details. The value can hold links. */
export function Details({ rows }: { rows: [label: string, value: React.ReactNode][] }) {
  return (
    <ul className="space-y-1">
      {rows.map(([label, value]) => (
        <li key={label}>
          <Translatable text={`${label}:`} /> {value}
        </li>
      ))}
    </ul>
  );
}

export function Table({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) {
  return (
    <div className="overflow-x-auto rounded-md border">
      <table className="w-full text-left text-sm">
        <thead className="bg-muted/50 text-foreground">
          <tr>
            {head.map((h) => (
              <th key={h} scope="col" className="px-4 py-2 font-semibold">
                <Translatable text={h} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-t align-top">
              {row.map((cell, j) => (
                <td key={j} className="px-4 py-2">
                  {typeof cell === 'string' ? <Translatable text={cell} /> : cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Email({ address }: { address: string }) {
  return (
    <a href={`mailto:${address}`} className={LINK}>
      {address}
    </a>
  );
}

export function ExternalLink({ href }: { href: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={LINK}>
      {href}
    </a>
  );
}

/** The sign-off at the end of each document. */
export function SignOff() {
  return (
    <div className="border-t pt-6 text-center text-muted-foreground">
      <p className="font-medium text-foreground">TravellingSouthAfrica.co.za</p>
      <p className="mt-1">
        <Translatable text="Map it. Plan it. Own it." />
      </p>
    </div>
  );
}

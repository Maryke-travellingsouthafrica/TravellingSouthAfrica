import { Kaushan_Script } from 'next/font/google';

/**
 * Brush-script font for the footer headings and taglines, exposed as --font-brush
 * (Tailwind: `font-brush`).
 * TODO(client): Kaushan Script stands in until the client sends the real font. To swap it,
 * replace this with next/font/local, e.g.
 *   localFont({ src: '../fonts/<file>.woff2', variable: '--font-brush', display: 'swap' })
 */
export const brushFont = Kaushan_Script({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-brush',
  display: 'swap',
});

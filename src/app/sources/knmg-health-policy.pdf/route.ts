// KNMG serves the PDF as an attachment. Preserve its contents and allow an inline citation link.
const source = 'https://www.knmg.nl/download/verkiezingsboodschap-knmg'

export async function GET() {
  const pdf = await fetch(source, { next: { revalidate: 86400 } })
  if (!pdf.ok || !pdf.headers.get('content-type')?.includes('application/pdf')) {
    return Response.redirect(source, 307)
  }

  return new Response(pdf.body, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'inline; filename="KNMG-health-policy.pdf"',
      'Content-Language': 'nl',
      'Link': '<' + source + '>; rel="canonical"',
      'X-Robots-Tag': 'noindex',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
    },
  })
}

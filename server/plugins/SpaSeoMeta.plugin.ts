const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export default defineNitroPlugin(nitroApp => {
  nitroApp.hooks.hook('render:html', (html, { event }) => {
    const rules = getRouteRules(event)
    if (rules.ssr !== false) return

    const site = useSiteConfig(event)
    if (!html.htmlAttrs.some(attr => attr.includes('lang='))) {
      html.htmlAttrs.push(`lang="${escapeHtml(site.defaultLocale ?? 'pt-BR')}"`)
    }

    const seoMeta = rules.seoMeta
    if (!seoMeta) return

    const tags: string[] = []
    if (seoMeta.title) {
      const title = site.name ? `${seoMeta.title} | ${site.name}` : seoMeta.title
      tags.push(`<title>${escapeHtml(title)}</title>`)
      tags.push(`<meta property="og:title" content="${escapeHtml(title)}">`)
    }
    if (seoMeta.description) {
      tags.push(`<meta name="description" content="${escapeHtml(seoMeta.description)}">`)
      tags.push(`<meta property="og:description" content="${escapeHtml(seoMeta.description)}">`)
    }
    html.head.unshift(tags.join(''))
  })
})

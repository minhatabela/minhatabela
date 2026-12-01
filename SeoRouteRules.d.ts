type RobotsRouteRule = boolean | string | { indexable: boolean; rule: string }

type SeoMetaRouteRule = {
  title?: string
  description?: string
}

declare module 'nitropack/types' {
  interface NitroRouteConfig {
    robots?: RobotsRouteRule
    seoMeta?: SeoMetaRouteRule
  }
  interface NitroRouteRules {
    robots?: RobotsRouteRule
    seoMeta?: SeoMetaRouteRule
  }
}

export {}

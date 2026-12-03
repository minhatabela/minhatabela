interface EspnCompetitor {
  homeAway: 'home' | 'away'
  team: { displayName: string }
  score: string
}

interface EspnEvent {
  competitions: Array<{
    competitors: EspnCompetitor[]
    status: { type: { name: string } }
    venue?: { fullName: string }
    date: string
  }>
}

interface EspnResponse {
  events: EspnEvent[]
}

export interface ScrapedResult {
  homeTeamName: string
  awayTeamName: string
  homeGoals: number | undefined
  awayGoals: number | undefined
  date: Date
  venueName: string | undefined
  finished: boolean
}

const ESPN_TEAM_MAP: Record<string, string> = {
  'Vasco da Gama': 'Vasco',
  'Red Bull Bragantino': 'Bragantino',
  'Athletico-PR': 'Athletico',
  'Atletico-MG': 'Atlético-MG',
  'Atletico Mineiro': 'Atlético-MG',
  'Sport Club Internacional': 'Internacional',
  'Sao Paulo': 'São Paulo',
  Gremio: 'Grêmio',
  Chapecoense: 'Chapecoense',
  Remo: 'Remo',
  Vitoria: 'Vitória'
}

function normalizeTeamName(espnName: string): string {
  return ESPN_TEAM_MAP[espnName] ?? espnName
}

export async function fetchResultsByDate(date: string): Promise<ScrapedResult[]> {
  const url = `https://site.api.espn.com/apis/site/v2/sports/soccer/bra.1/scoreboard?dates=${date}`
  const response = await fetch(url, {
    headers: { 'Accept-Encoding': 'gzip' }
  })

  if (!response.ok) {
    throw new Error(`ESPN API error: ${response.status}`)
  }

  const data = (await response.json()) as EspnResponse
  const results: ScrapedResult[] = []

  for (const event of data.events) {
    const competition = event.competitions[0]
    if (!competition) continue

    const home = competition.competitors.find(c => c.homeAway === 'home')
    const away = competition.competitors.find(c => c.homeAway === 'away')
    if (!home || !away) continue

    const finished = competition.status.type.name === 'STATUS_FULL_TIME'

    results.push({
      homeTeamName: normalizeTeamName(home.team.displayName),
      awayTeamName: normalizeTeamName(away.team.displayName),
      homeGoals: finished ? Number(home.score) : undefined,
      awayGoals: finished ? Number(away.score) : undefined,
      date: new Date(competition.date),
      venueName: competition.venue?.fullName,
      finished
    })
  }

  return results
}

export async function fetchResultsForDateRange(
  startDate: Date,
  endDate: Date
): Promise<ScrapedResult[]> {
  const results: ScrapedResult[] = []
  const current = new Date(startDate)

  while (current <= endDate) {
    const dateStr = current.toISOString().slice(0, 10).replace(/-/g, '')
    const dayResults = await fetchResultsByDate(dateStr)
    results.push(...dayResults)
    current.setDate(current.getDate() + 1)
  }

  return results
}

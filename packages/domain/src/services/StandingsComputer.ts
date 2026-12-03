import type { Match } from '../entities/Match'
import type { Team } from '../entities/Team'
import type { StandingPosition } from '../dtos/StandingPosition.dto'
import type { StandingsFilters } from '../dtos/StandingsFilters.dto'
import { TeamStats } from './TeamStats'
import { orderBy } from 'lodash'

export class StandingsComputer {
  constructor(
    private readonly matches: Match[],
    private readonly teams: Team[],
    private readonly standingsFilters: StandingsFilters
  ) {}

  compute(): StandingPosition[] {
    const orderedStandings = orderBy(
      this.teams.map(team => new TeamStats(team, this.matches, this.standingsFilters).getTeamStats),
      ['points', 'wins', 'diffGoals', 'proGoals'],
      ['desc', 'desc', 'desc', 'desc']
    )

    return orderedStandings
  }
}

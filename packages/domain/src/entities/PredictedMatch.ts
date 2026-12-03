import { isDefined } from '../helpers/isDefined'
import type { IObservable } from '../ports/IObservable.interface'
import { Match } from './Match'
import type { Team } from './Team'
import type { Venue } from './Venue'

export interface IPredictedMatchObserver {
  execute(match: PredictedMatch): void
}

export class PredictedMatch extends Match implements IObservable<IPredictedMatchObserver> {
  private readonly observers?: IPredictedMatchObserver[] = []

  constructor(
    override readonly id: string,
    override readonly season: number,
    override readonly homeTeam: Team,
    override readonly awayTeam: Team,
    override readonly round?: number,
    override readonly date?: Date,
    override readonly venue?: Venue,
    override homeGoals?: number,
    override awayGoals?: number,
    readonly predictedMatchId?: string
  ) {
    super(id, season, homeTeam, awayTeam, round, date, venue, homeGoals, awayGoals)
  }

  addObserver(observer: IPredictedMatchObserver): void {
    this.observers!.push(observer)
  }

  setScore(homeGoals: number, awayGoals: number) {
    this.awayGoals = awayGoals
    this.homeGoals = homeGoals

    if (isDefined(this.homeGoals) && isDefined(this.awayGoals)) {
      this.observers!.forEach(observer => observer.execute(this))
    }
  }
}

import { format, isThisWeek } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { isDefined } from '../helpers/isDefined'
import type { Team } from './Team'
import type { Venue } from './Venue'

export class Match {
  constructor(
    readonly id: string,
    readonly season: number,
    readonly homeTeam: Team,
    readonly awayTeam: Team,
    public round?: number,
    public date?: Date,
    public venue?: Venue,
    public homeGoals?: number,
    public awayGoals?: number
  ) {}

  get isFinished(): boolean {
    return isDefined(this.awayGoals) && isDefined(this.homeGoals)
  }

  get isPostponed(): boolean {
    return !isDefined(this.date)
  }

  get isThisWeek(): boolean {
    if (!this.date) return false
    return isThisWeek(this.date)
  }

  get realizationDateTime(): string | undefined {
    if (!this.date) return undefined
    return format(this.date, 'd MMM HH:mm', { locale: ptBR })
  }

  get status() {
    if (isDefined(this.awayGoals) && isDefined(this.homeGoals)) {
      return { label: 'Finalizada', color: 'success' as const, icon: 'i-lucide-check-circle' }
    }
    return { label: 'Não iniciada', color: 'neutral' as const, icon: 'i-lucide-pause' }
  }
}

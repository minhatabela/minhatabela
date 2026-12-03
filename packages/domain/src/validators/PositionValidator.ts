import type { IValidator } from '../ports/IValidatable.interface'

export class PositionValidator implements IValidator<number> {
  isValid(value: number): boolean {
    return value > 0 && value <= 20
  }
}

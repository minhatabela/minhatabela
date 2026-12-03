export class Venue {
  constructor(
    readonly id: string,
    readonly name: string
  ) {}

  get displayName() {
    return this.name ? this.name : 'A definir'
  }
}

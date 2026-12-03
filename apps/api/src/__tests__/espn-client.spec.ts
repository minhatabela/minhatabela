import { describe, expect, it, vi } from 'vitest'
import { fetchResultsByDate } from '../workers/espn-client'

const mockEspnResponse = {
  events: [
    {
      competitions: [
        {
          competitors: [
            { homeAway: 'home', team: { displayName: 'Palmeiras' }, score: '2' },
            { homeAway: 'away', team: { displayName: 'Vasco da Gama' }, score: '1' }
          ],
          status: { type: { name: 'STATUS_FULL_TIME' } },
          venue: { fullName: 'Allianz Parque' },
          date: '2026-06-15T22:00Z'
        }
      ]
    },
    {
      competitions: [
        {
          competitors: [
            { homeAway: 'home', team: { displayName: 'Red Bull Bragantino' }, score: '0' },
            { homeAway: 'away', team: { displayName: 'Flamengo' }, score: '0' }
          ],
          status: { type: { name: 'STATUS_IN_PROGRESS' } },
          venue: { fullName: 'Nabi Abi Chedid' },
          date: '2026-06-15T20:00Z'
        }
      ]
    }
  ]
}

describe('ESPN Client', () => {
  it('parses finished matches with normalized team names', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockEspnResponse)
      })
    )

    const results = await fetchResultsByDate('20260615')

    expect(results).toHaveLength(2)

    expect(results[0]!.homeTeamName).toBe('Palmeiras')
    expect(results[0]!.awayTeamName).toBe('Vasco')
    expect(results[0]!.homeGoals).toBe(2)
    expect(results[0]!.awayGoals).toBe(1)
    expect(results[0]!.finished).toBe(true)
    expect(results[0]!.venueName).toBe('Allianz Parque')

    expect(results[1]!.homeTeamName).toBe('Bragantino')
    expect(results[1]!.awayTeamName).toBe('Flamengo')
    expect(results[1]!.homeGoals).toBeUndefined()
    expect(results[1]!.awayGoals).toBeUndefined()
    expect(results[1]!.finished).toBe(false)

    vi.unstubAllGlobals()
  })

  it('throws on ESPN API error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500 }))

    await expect(fetchResultsByDate('20260615')).rejects.toThrow('ESPN API error: 500')

    vi.unstubAllGlobals()
  })
})

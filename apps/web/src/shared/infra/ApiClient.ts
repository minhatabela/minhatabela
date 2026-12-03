export class ApiClient {
  constructor(
    private baseUrl: string,
    private getToken?: () => Promise<string | undefined>
  ) {}

  private async headers(): Promise<Record<string, string>> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json'
    }

    if (this.getToken) {
      const token = await this.getToken()
      if (token) {
        headers['Authorization'] = `Bearer ${token}`
      }
    }

    return headers
  }

  async get<T>(path: string, params?: Record<string, string>): Promise<T> {
    const url = new URL(path, this.baseUrl)
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          url.searchParams.set(key, value)
        }
      })
    }

    const response = await fetch(url.toString(), { headers: await this.headers() })
    if (!response.ok) throw new Error(`API error: ${response.status}`)
    return response.json()
  }

  async put<T>(path: string, body: unknown): Promise<T> {
    const response = await fetch(new URL(path, this.baseUrl).toString(), {
      method: 'PUT',
      headers: await this.headers(),
      body: JSON.stringify(body)
    })
    if (!response.ok) throw new Error(`API error: ${response.status}`)
    return response.json()
  }

  async delete(path: string): Promise<void> {
    const response = await fetch(new URL(path, this.baseUrl).toString(), {
      method: 'DELETE',
      headers: await this.headers()
    })
    if (!response.ok) throw new Error(`API error: ${response.status}`)
  }
}

import { ref } from 'vue'

const activeSeason = ref<number>()
const loading = ref(false)

export function useActiveSeason() {
  async function load() {
    if (activeSeason.value) return activeSeason.value
    loading.value = true
    try {
      const apiUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:8787'
      const res = await fetch(`${apiUrl}/api/active-season`)
      const data = await res.json()
      activeSeason.value = data.season
    } catch {
      activeSeason.value = new Date().getFullYear()
    } finally {
      loading.value = false
    }
    return activeSeason.value
  }

  return { activeSeason, loading, load }
}

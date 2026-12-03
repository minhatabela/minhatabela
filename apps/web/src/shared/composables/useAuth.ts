import { ref } from 'vue'
import { createClient, type User } from '@supabase/supabase-js'
import { usePredictionsStore } from '@/features/predictions/stores/predictions.store'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL ?? ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY ?? ''
const supabase = createClient(supabaseUrl, supabaseAnonKey)

const user = ref<User>()

supabase.auth.onAuthStateChange((_event, session) => {
  user.value = session?.user ?? undefined
})

export function useAuth() {
  async function login() {
    await supabase.auth.signInWithOAuth({ provider: 'google' })
  }

  async function logout() {
    await supabase.auth.signOut()
    usePredictionsStore().clearPredictions()
    user.value = undefined
  }

  async function getToken(): Promise<string | undefined> {
    const { data } = await supabase.auth.getSession()
    return data.session?.access_token
  }

  return { user, login, logout, getToken }
}

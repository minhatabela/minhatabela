import { usePredictionsStore } from '~~/layers/predictions/application/stores/Predictions.store'

export const useAuth = () => {
  const supabase = useSupabaseClient()
  const toast = useToast()
  async function login() {
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google' })
    if (error) {
      toast.add({ title: 'Erro ao realizar o login', color: 'error' })
    }
  }

  async function logout() {
    const { error } = await supabase.auth.signOut()
    if (error) {
      toast.add({ title: 'Erro ao tentar sair', color: 'error' })
    } else {
      usePredictionsStore().clearPredictions()
    }
  }

  return { login, logout }
}

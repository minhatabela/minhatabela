import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ui from '@nuxt/ui/vue-plugin'
import App from './App.vue'
import { router } from './router'
import {
  createRepositories,
  standingsRepoKey,
  matchRepoKey,
  predictionRepoKey,
  seasonRepoKey,
  scheduleStrengthRepoKey
} from './shared/infra/providers'
import { useAuth } from './shared/composables/useAuth'
import './assets/css/main.css'

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(ui)

const { getToken } = useAuth()
const repos = createRepositories(getToken)

app.provide(standingsRepoKey, repos.standings)
app.provide(matchRepoKey, repos.matches)
app.provide(predictionRepoKey, repos.predictions)
app.provide(seasonRepoKey, repos.season)
app.provide(scheduleStrengthRepoKey, repos.scheduleStrength)

app.mount('#app')

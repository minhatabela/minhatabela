<template>
  <div class="flex flex-col items-center gap-8 px-4 py-16">
    <div class="text-center">
      <h1
        class="text-4xl font-bold sm:text-5xl"
        style="font-family: var(--font-display)"
      >
        Simule o <span class="text-primary">Brasileirão</span> rodada a rodada
      </h1>
      <p class="text-muted mx-auto mt-4 max-w-lg text-lg">
        Preencha os placares, veja a tabela mudar na hora e acompanhe o resumo da temporada.
      </p>
    </div>

    <UButton
      to="/simular"
      size="xl"
      icon="i-lucide-play"
      class="rounded-full"
    >
      Começar a simular
    </UButton>

    <div class="mt-8 grid w-full max-w-4xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <UCard variant="subtle">
        <template #header>
          <div class="flex items-center gap-2">
            <UIcon
              name="i-lucide-table"
              class="text-primary"
            />
            <span class="font-semibold">Classificação ao vivo</span>
          </div>
        </template>
        <p class="text-muted text-sm">
          Tabela completa do Brasileirão com posições, pontos, gols e aproveitamento atualizados
          automaticamente.
        </p>
      </UCard>

      <UCard variant="subtle">
        <template #header>
          <div class="flex items-center gap-2">
            <UIcon
              name="i-lucide-pencil"
              class="text-primary"
            />
            <span class="font-semibold">Simule os placares</span>
          </div>
        </template>
        <p class="text-muted text-sm">
          Preencha os resultados das partidas e veja como a tabela ficaria com seus palpites.
        </p>
      </UCard>

      <UCard variant="subtle">
        <template #header>
          <div class="flex items-center gap-2">
            <UIcon
              name="i-lucide-trophy"
              class="text-primary"
            />
            <span class="font-semibold">Resumo da temporada</span>
          </div>
        </template>
        <p class="text-muted text-sm">
          Campeão, rebaixados, classificados para a Libertadores e Sul-Americana, destaques e mais.
        </p>
      </UCard>

      <UCard variant="subtle">
        <template #header>
          <div class="flex items-center gap-2">
            <UIcon
              name="i-lucide-filter"
              class="text-primary"
            />
            <span class="font-semibold">Filtros avançados</span>
          </div>
        </template>
        <p class="text-muted text-sm">
          Veja a tabela apenas com jogos em casa, fora, turno ou returno.
        </p>
      </UCard>

      <UCard variant="subtle">
        <template #header>
          <div class="flex items-center gap-2">
            <UIcon
              name="i-lucide-cloud"
              class="text-primary"
            />
            <span class="font-semibold">Salve na nuvem</span>
          </div>
        </template>
        <p class="text-muted text-sm">
          Faça login com Google e seus palpites ficam salvos para acessar de qualquer dispositivo.
        </p>
      </UCard>

      <UCard variant="subtle">
        <template #header>
          <div class="flex items-center gap-2">
            <UIcon
              name="i-lucide-shield-check"
              class="text-primary"
            />
            <span class="font-semibold">Zonas de classificação</span>
          </div>
        </template>
        <p class="text-muted text-sm">
          Veja quem está na Libertadores, Sul-Americana e zona de rebaixamento com detalhes.
        </p>
      </UCard>
    </div>
  </div>
</template>

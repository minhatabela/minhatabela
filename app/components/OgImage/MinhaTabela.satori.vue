<script setup lang="ts">
const {
  eyebrow = 'Brasileirão 2026',
  title = 'Simule o Brasileirão',
  subtitle = 'Rodada a rodada, com a tabela atualizada na hora',
  emblem = '',
  badge = ''
} = defineProps<{
  eyebrow?: string
  title?: string
  subtitle?: string
  emblem?: string
  badge?: string
}>()
</script>

<template>
  <div
    style="
      position: relative;
      width: 1200px;
      height: 600px;
      display: flex;
      flex-direction: column;
      background-color: #09090b;
      background-image: radial-gradient(circle at 82% 45%, #365314 0%, #09090b 60%);
      color: #fafafa;
      font-family: 'Inter';
    "
  >
    <div
      style="
        display: flex;
        box-sizing: border-box;
        width: 1200px;
        height: 120px;
        justify-content: space-between;
        align-items: flex-start;
        padding-top: 48px;
        padding-left: 72px;
        padding-right: 72px;
      "
    >
      <span style="font-size: 34px; font-weight: 700">minhatabela</span>
      <span
        style="
          display: flex;
          padding-top: 8px;
          padding-bottom: 8px;
          padding-left: 22px;
          padding-right: 22px;
          border-radius: 999px;
          border: 2px solid #a3e635;
          color: #a3e635;
          font-size: 24px;
          font-weight: 700;
        "
        >{{ eyebrow }}</span
      >
    </div>

    <div
      style="
        position: relative;
        display: flex;
        box-sizing: border-box;
        width: 1200px;
        height: 420px;
        padding-top: 90px;
        padding-left: 72px;
        padding-right: 72px;
      "
    >
      <div style="display: flex; flex-direction: column; width: 760px">
        <span
          style="
            display: flex;
            font-family: 'Anton';
            font-size: 112px;
            line-height: 0.95;
            text-transform: uppercase;
          "
          >{{ title }}</span
        >
        <span style="display: flex; margin-top: 22px; font-size: 32px; color: #d4d4d8">{{
          subtitle
        }}</span>
      </div>
      <div
        v-if="emblem"
        style="
          position: absolute;
          top: 130px;
          right: 110px;
          display: flex;
          flex-direction: column;
          align-items: center;
          width: 260px;
        "
      >
        <img
          :src="emblem"
          width="200"
          height="200"
          style="width: 200px; height: 200px"
        />
        <span
          v-if="badge"
          style="
            display: flex;
            margin-top: 16px;
            padding-top: 4px;
            padding-bottom: 4px;
            padding-left: 20px;
            padding-right: 20px;
            border-radius: 999px;
            background-color: #a3e635;
            color: #09090b;
            font-family: 'Anton';
            font-size: 30px;
            text-transform: uppercase;
          "
          >{{ badge }}</span
        >
      </div>
    </div>

    <div
      style="
        display: flex;
        box-sizing: border-box;
        width: 1200px;
        height: 60px;
        justify-content: space-between;
        padding-top: 14px;
        padding-left: 72px;
        padding-right: 72px;
        background-color: #a3e635;
        color: #09090b;
        font-size: 24px;
        font-weight: 700;
      "
    >
      <span>minhatabela.com</span>
      <span>Simule · Acompanhe · Compartilhe</span>
    </div>
  </div>
</template>

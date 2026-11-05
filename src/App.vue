<template>
  <Header :active-tab="activeTab" />

  <main>
    <Title @home="setActiveTabTo('home')" />
    <Workflow @workflow="setActiveTabTo('workflow')" />
    <AgreementLab />
    <Team id="team" @team="setActiveTabTo('team')" />
  </main>
  
  <Footer @contact="setActiveTabTo('contact')" />
</template>

<script setup lang="ts">
import Team from "./components/Team.vue";
import Header from "./components/Header.vue";
import Workflow from "./components/Workflow.vue";
import Footer from "./components/Footer.vue";
import Title from "./components/Title.vue";
import AgreementLab from "./components/AgreementLab.vue";

import { ref } from "vue";
const activeTab = ref("home");

function setActiveTabTo(tabName: string) {
  activeTab.value = tabName;
}
</script>

<style>
:root {
  --color-surface: #ffffff;
  --color-ink: #1a1a1a;
  --color-border: #d1d5db;
  --color-accent: #0d5984;
  --color-on-accent: #ffffff;
}
</style>

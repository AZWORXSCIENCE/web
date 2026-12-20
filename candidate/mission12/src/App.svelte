<script lang="ts">
  import AppShell from './components/AppShell.svelte';
  import HomePage from './pages/HomePage.svelte';
  import LibraryPage from './pages/LibraryPage.svelte';
  import DisciplineDetailPage from './pages/DisciplineDetailPage.svelte';
  import ConceptDetailPage from './pages/ConceptDetailPage.svelte';
  import KnowledgeGraphPage from './pages/KnowledgeGraphPage.svelte';
  import SearchPage from './pages/SearchPage.svelte';
  import LearningPathsPage from './pages/LearningPathsPage.svelte';
  import VisualizationsPage from './pages/VisualizationsPage.svelte';
  import ProvenancePage from './pages/ProvenancePage.svelte';
  import AboutPage from './pages/AboutPage.svelte';
  import SystemStatesPage from './pages/SystemStatesPage.svelte';
  import NotFoundPage from './pages/NotFoundPage.svelte';
  import { appState } from './lib/stores/appState.svelte';
</script>

<AppShell>
  {#if appState.route.name === 'home'}
    <HomePage />
  {:else if appState.route.name === 'library'}
    <LibraryPage />
  {:else if appState.route.name === 'discipline' && appState.route.param}
    <DisciplineDetailPage disciplineId={appState.route.param} />
  {:else if appState.route.name === 'concept' && appState.route.param}
    <ConceptDetailPage conceptId={appState.route.param} />
  {:else if appState.route.name === 'graph'}
    <KnowledgeGraphPage />
  {:else if appState.route.name === 'search'}
    <SearchPage />
  {:else if appState.route.name === 'learning-paths'}
    <LearningPathsPage />
  {:else if appState.route.name === 'visualizations'}
    <VisualizationsPage />
  {:else if appState.route.name === 'provenance'}
    <ProvenancePage />
  {:else if appState.route.name === 'about'}
    <AboutPage />
  {:else if appState.route.name === 'system-states'}
    <SystemStatesPage />
  {:else}
    <NotFoundPage />
  {/if}
</AppShell>

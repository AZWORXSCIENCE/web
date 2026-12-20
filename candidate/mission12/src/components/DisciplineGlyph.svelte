<script lang="ts">
  import { DISCIPLINE_GLYPHS } from '../lib/assets/icons';

  interface Props {
    disciplineId: string;
    size?: number;
  }
  let { disciplineId, size = 24 }: Props = $props();

  const glyph = $derived(DISCIPLINE_GLYPHS[disciplineId] ?? DISCIPLINE_GLYPHS['mathematics']);
</script>

{#if glyph}
  <svg
    width={size}
    height={size}
    viewBox={glyph.viewBox}
    fill="none"
    stroke="currentColor"
    stroke-width="1.5"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    {#each glyph.elements as el}
      {#if el.tag === 'path'}
        <path {...el.attrs} />
      {:else if el.tag === 'circle'}
        <circle {...el.attrs} />
      {:else if el.tag === 'rect'}
        <rect {...el.attrs} />
      {:else if el.tag === 'line'}
        <line {...el.attrs} />
      {:else if el.tag === 'ellipse'}
        <ellipse {...el.attrs} />
      {:else if el.tag === 'polygon'}
        <polygon {...el.attrs} />
      {:else if el.tag === 'polyline'}
        <polyline {...el.attrs} />
      {/if}
    {/each}
  </svg>
{/if}

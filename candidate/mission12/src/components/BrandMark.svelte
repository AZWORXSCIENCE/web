<script lang="ts">
  interface Props {
    size?: number;
  }
  let { size = 28 }: Props = $props();
</script>

<svg
  width={size}
  height={size}
  viewBox="0 0 36 36"
  fill="none"
  aria-hidden="true"
  focusable="false"
>
  <rect width="36" height="36" rx="8" fill="#233B37" />
  <circle cx="18" cy="18" r="13" stroke="#8B5DAD" stroke-opacity="0.45" stroke-width="1" stroke-dasharray="18 8" />
  <circle cx="18" cy="18" r="10" stroke="#F2F4EC" stroke-opacity="0.6" stroke-width="1" stroke-dasharray="14 6" />
  <circle cx="18" cy="18" r="7" stroke="#BD9BDD" stroke-opacity="0.85" stroke-width="1.25" stroke-dasharray="10 4" />
  <circle cx="18" cy="18" r="3.5" fill="#8B5DAD" />
</svg>

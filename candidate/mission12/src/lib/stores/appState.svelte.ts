import { tick } from 'svelte';
import type { Locale } from '../i18n/translations';
import { verifyVisualizationIntegration } from '../api/readOnlyClient';

export type ThemeMode = 'light' | 'dark' | 'system';

export interface ParsedRoute {
  name:
    | 'home'
    | 'library'
    | 'discipline'
    | 'concept'
    | 'graph'
    | 'search'
    | 'learning-paths'
    | 'visualizations'
    | 'provenance'
    | 'about'
    | 'system-states'
    | 'not-found';
  param?: string;
  query: URLSearchParams;
  pathname: string;
}

export function parsePathname(pathname: string, search = ''): ParsedRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const query = new URLSearchParams(search);

  if (clean === '/') return { name: 'home', query, pathname: '/' };
  if (clean === '/library') return { name: 'library', query, pathname: '/library' };
  if (clean === '/graph') return { name: 'graph', query, pathname: '/graph' };
  if (clean === '/search') return { name: 'search', query, pathname: '/search' };
  if (clean === '/learning-paths') return { name: 'learning-paths', query, pathname: '/learning-paths' };
  if (clean === '/visualizations') return { name: 'visualizations', query, pathname: '/visualizations' };
  if (clean === '/provenance') return { name: 'provenance', query, pathname: '/provenance' };
  if (clean === '/about') return { name: 'about', query, pathname: '/about' };
  if (clean === '/system-states') return { name: 'system-states', query, pathname: '/system-states' };

  const discMatch = clean.match(/^\/disciplines\/([a-z0-9-]+)$/);
  if (discMatch && discMatch[1]) {
    return { name: 'discipline', param: discMatch[1], query, pathname: clean };
  }

  const conceptMatch = clean.match(/^\/concepts\/([a-z0-9.-]+)$/);
  if (conceptMatch && conceptMatch[1]) {
    return { name: 'concept', param: conceptMatch[1], query, pathname: clean };
  }

  return { name: 'not-found', query, pathname: clean };
}

class AtlasAppState {
  route = $state<ParsedRoute>(
    typeof window !== 'undefined'
      ? parsePathname(window.location.pathname, window.location.search)
      : parsePathname('/')
  );
  locale = $state<Locale>('en');
  themeMode = $state<ThemeMode>('light');
  resolvedTheme = $state<'light' | 'dark'>('light');
  announcement = $state<string>('');
  contractCheck = verifyVisualizationIntegration();

  constructor() {
    if (typeof window !== 'undefined') {
      const qs = new URLSearchParams(window.location.search);
      const qLang = qs.get('lang');
      if (qLang === 'en' || qLang === 'id') {
        this.locale = qLang;
      }
      const qTheme = qs.get('theme');
      if (qTheme === 'light' || qTheme === 'dark' || qTheme === 'system') {
        this.themeMode = qTheme;
      }
      this.syncDom();

      window.addEventListener('popstate', () => {
        this.route = parsePathname(window.location.pathname, window.location.search);
        const popQs = this.route.query;
        const pLang = popQs.get('lang');
        this.locale = pLang === 'id' ? 'id' : 'en';
        const pTheme = popQs.get('theme');
        this.themeMode = pTheme === 'dark' || pTheme === 'system' ? pTheme : 'light';
        this.syncDom();
      });

      const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
      mq?.addEventListener?.('change', () => {
        if (this.themeMode === 'system') this.syncDom();
      });
    }
  }

  private computeResolvedTheme(): 'light' | 'dark' {
    if (this.themeMode === 'light' || this.themeMode === 'dark') return this.themeMode;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  }

  syncDom(): void {
    this.resolvedTheme = this.computeResolvedTheme();
    if (typeof document !== 'undefined') {
      document.documentElement.lang = this.locale;
      document.documentElement.setAttribute('data-theme', this.resolvedTheme);
    }
  }

  navigate(path: string, extraQuery?: Record<string, string>): void {
    const [rawPath, rawSearch] = path.split('?');
    const qs = new URLSearchParams(rawSearch ?? '');
    if (extraQuery) {
      for (const [k, v] of Object.entries(extraQuery)) {
        if (v) qs.set(k, v);
      }
    }
    if (this.locale !== 'en') qs.set('lang', this.locale);
    if (this.themeMode !== 'light') qs.set('theme', this.themeMode);
    const searchStr = qs.toString() ? `?${qs.toString()}` : '';
    const fullUrl = `${rawPath || '/'}${searchStr}`;

    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', fullUrl);
    }
    this.route = parsePathname(rawPath || '/', searchStr);
    this.announce(this.route.pathname);
    void tick().then(() => document.getElementById('main-content')?.focus({preventScroll:true}));
    if (typeof window !== 'undefined') {
      try { window.scrollTo?.({ top: 0, behavior: 'auto' }); } catch { /* jsdom */ }
    }
  }

  setLocale(next: Locale): void {
    this.locale = next;
    this.syncDom();
    this.updateQueryParam('lang', next === 'en' ? null : next);
    this.announce(next === 'id' ? 'Bahasa diubah ke Bahasa Indonesia' : 'Language switched to English');
  }

  setTheme(next: ThemeMode): void {
    this.themeMode = next;
    this.syncDom();
    this.updateQueryParam('theme', next === 'light' ? null : next);
    this.announce(this.locale==='id' ? `Tema diubah: ${next}` : `Theme set to ${next}`);
  }

  announce(message: string): void {
    this.announcement = message;
  }

  private updateQueryParam(key: string, value: string | null): void {
    if (typeof window === 'undefined') return;
    const qs = new URLSearchParams(window.location.search);
    if (value === null) qs.delete(key);
    else qs.set(key, value);
    const searchStr = qs.toString() ? `?${qs.toString()}` : '';
    window.history.replaceState({}, '', `${window.location.pathname}${searchStr}`);
  }
}

export const appState = new AtlasAppState();

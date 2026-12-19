import type { Memory } from '../types';

export function createMemory(memory: Omit<Memory, 'createdAt'>): Memory {
  return { ...memory, createdAt: Date.now() };
}

const domains: Record<string, string> = {
  echo: 'Lembrança', help: 'Ajuda', limit: 'Limites', mistake: 'Erros',
  privacy: 'Privacidade', trust: 'Confiança', truth: 'Sinceridade',
};

export function domainLabel(domain: string): string {
  return Object.hasOwn(domains, domain) ? domains[domain] : domain;
}

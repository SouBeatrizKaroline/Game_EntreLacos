import { test, expect } from '@playwright/test';

for (const [index, ending] of ['Conexão e Escuta Protegida', 'Limite Firme e Reparado', 'Obediência sob Tensão'].entries()) {
  test(`capítulo completo: ${ending}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto('/');
    await page.getByRole('button', { name: 'Nova história', exact: true }).click();
    for (let step = 0; step < 7; step++) {
      await page.getByRole('group', { name: 'Opções de resposta' }).getByRole('button').first().click();
    }
    await expect(page.getByRole('dialog')).toBeVisible();
    const before = await page.evaluate(() => localStorage.getItem('entre_lacos_save_v1'));
    await page.keyboard.press('1');
    expect(await page.evaluate(() => localStorage.getItem('entre_lacos_save_v1'))).toBe(before);
    await page.getByRole('button', { name: 'Entendido, voltar ao jogo' }).click();
    await page.getByRole('group', { name: 'Opções de resposta' }).getByRole('button').nth(index).click();
    await page.getByRole('group', { name: 'Opções de resposta' }).getByRole('button').click();
    await expect(page.getByRole('heading', { name: 'Reflexão do Capítulo' })).toBeVisible();
    await page.getByRole('button', { name: /Posso ir com você/ }).click();
    await expect(page.getByText('Companhia no caminho')).toBeVisible();
    await expect(page.getByText(`Desfecho: ${ending}`, { exact: false })).toBeVisible();
    await page.reload();
    await page.getByRole('button', { name: 'Continuar', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Reflexão do Capítulo' })).toBeVisible();
    await expect(page.getByText('Companhia no caminho')).toBeVisible();
    await page.getByRole('button', { name: 'Experimentar outras escolhas' }).click();
    await expect(page.getByRole('button', { name: /Aguardar a resposta do outro lado/ })).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test('revela texto, retoma progresso e aplica acessibilidade no celular', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Nova história', exact: true }).click();
  await page.getByRole('button', { name: 'Exibir texto completo imediatamente' }).click();
  const dialogue = page.locator('span[aria-hidden="true"]').filter({ hasText: 'Lia? Cheguei' });
  const fullText = await dialogue.textContent();
  await page.waitForTimeout(150);
  expect(await dialogue.textContent()).toBe(fullText);
  await page.keyboard.press('1');
  await page.reload();
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await expect(page.getByRole('button', { name: /Girar a maçaneta/ })).toBeVisible();
  await page.getByRole('button', { name: 'Abrir opções de acessibilidade e configurações' }).click();
  await page.getByRole('button', { name: 'Máximo', exact: true }).click();
  await page.getByRole('switch').first().click();
  await page.getByRole('button', { name: 'Salvar e fechar' }).click();
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize)).toBe('20.8px');
  expect(await page.locator('main').evaluate(el => getComputedStyle(el).backgroundColor)).toBe('rgb(0, 0, 0)');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('save corrompido não impede iniciar', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('entre_lacos_save_v1', '{broken'));
  await page.goto('/');
  await page.getByRole('button', { name: 'Nova história', exact: true }).click();
  await expect(page.getByRole('group', { name: 'Opções de resposta' })).toBeVisible();
});

for (const [index, outcome] of ['Uma mensagem a quatro mãos', 'Um sinal na manga', 'Depois do jantar'].entries()) {
  test('continuidade entre os capítulos • ' + outcome, async ({ page }) => {
    await page.setViewportSize(index === 1 ? { width: 844, height: 390 } : { width: 390, height: 844 });
    await page.goto('/');
    const choose = (n: number) => page.getByRole('group', { name: 'Opções de resposta' }).getByRole('button').nth(n).click();
    const resume = async () => {
      await page.reload();
      await page.getByRole('button', { name: 'Continuar', exact: true }).click();
    };
    await page.getByRole('button', { name: 'Nova história', exact: true }).click();
    for (let step = 0; step < 7; step++) await choose(0);
    await page.getByRole('button', { name: 'Entendido, voltar ao jogo' }).click();
    await choose(index);
    await choose(0);
    await page.getByRole('button', { name: index === 0 ? /Se preferir escrever/ : /Posso ir com você/ }).click();
    await page.getByRole('button', { name: /Jogar capítulo 2/ }).click();
    await expect(page.getByText('Na volta da escola • Lia', { exact: true })).toBeVisible();
    await choose(0);
    await resume();
    await expect(page.getByRole('main').getByText(/Cozinha • Ao lado de Lia/)).toBeVisible();
    await choose(index === 0 ? 0 : 1);
    if (index === 1) {
      await choose(0); // reparação
      await page.getByRole('button', { name: /ensaiar no caminho/ }).click();
    }
    await choose(index === 0 ? 0 : 1);
    await choose(0);
    await expect(page.getByRole('heading', { name: 'Reflexão do Capítulo' })).toBeVisible();
    await resume();
    await expect(page.getByText(outcome, { exact: true }).first()).toBeVisible();
    await expect(page.getByRole('button', { name: /Jogar capítulo 2/ })).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const save = await page.evaluate(() => JSON.parse(localStorage.getItem('entre_lacos_save_v1')!));
    expect(save.flags.doorEnding).toBeTruthy();
    expect(save.memories.filter((m: {id: string}) => m.id.startsWith('mem_morning_'))).toHaveLength(1);
    expect(save.currentEnding).toBe(['written_together', 'side_by_side', 'evening_promise'][index]);
  });
}

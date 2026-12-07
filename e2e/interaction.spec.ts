import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const widths=[320,360,375,390,414,768,1024,1280,1440,1920];
const pages=[{hash:'#home',heading:/La ville/},{hash:'#search',heading:'Autour de moi'},{hash:'#daily',heading:'Mon quotidien'},{hash:'#delivery',heading:'Mes livraisons'}];

test('all required widths reflow without page-level horizontal overflow',async({page})=>{
  for(const width of widths){
    await page.setViewportSize({width,height:900});await page.goto('/#home');
    await expect(page.getByRole('heading',{name:/La ville/})).toBeVisible();
    const dimensions=await page.evaluate(()=>({client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
    expect(dimensions.scroll,`horizontal overflow at ${width}px`).toBeLessThanOrEqual(dimensions.client+1);
    await page.screenshot({path:`test-results/responsive-${width}.png`,fullPage:true});
  }
});

test('all four pages render without horizontal overflow on compact, tablet and desktop widths',async({page})=>{
  for(const width of [320,390,768,1024,1920])for(const view of pages){
    await page.setViewportSize({width,height:844});await page.goto(`/${view.hash}`);
    await expect(page.getByRole('heading',{name:view.heading}).first()).toBeVisible();
    const dimensions=await page.evaluate(()=>({client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,bodyClient:document.body.clientWidth,bodyScroll:document.body.scrollWidth,workspace:document.querySelector('main')?{width:document.querySelector('main')!.getBoundingClientRect().width,scroll:document.querySelector('main')!.scrollWidth,client:document.querySelector('main')!.clientWidth}:null,wideChildren:[...document.querySelectorAll<HTMLElement>('*')].map(el=>({tag:el.tagName,cls:el.className.toString().slice(0,60),left:Math.round(el.getBoundingClientRect().left),right:Math.round(el.getBoundingClientRect().right),width:Math.round(el.getBoundingClientRect().width),scrollWidth:el.scrollWidth,clientWidth:el.clientWidth})).filter(el=>el.scrollWidth>el.clientWidth+10).slice(0,10),offenders:[...document.querySelectorAll<HTMLElement>('*')].map(el=>({tag:el.tagName,cls:el.className.toString().slice(0,60),left:Math.round(el.getBoundingClientRect().left),right:Math.round(el.getBoundingClientRect().right),width:Math.round(el.getBoundingClientRect().width),scrollWidth:el.scrollWidth,clientWidth:el.clientWidth})).filter(el=>el.right>document.documentElement.clientWidth+1&&el.left<document.documentElement.clientWidth).slice(0,12)}));
    expect(dimensions.scroll,`${view.hash} overflows at ${width}px: ${JSON.stringify(dimensions)}`).toBeLessThanOrEqual(dimensions.client+1);
    await page.screenshot({path:`test-results/${view.hash.slice(1)}-${width}.png`,fullPage:true});
  }
});

test('drawer supports focus, escape and all three persistent theme modes',async({page})=>{
  await page.setViewportSize({width:390,height:844});await page.emulateMedia({colorScheme:'dark'});await page.goto('/#home');
  const menu=page.getByRole('button',{name:'Ouvrir le menu principal'});await menu.click();
  await expect(page.getByRole('dialog',{name:'Menu principal'})).toBeVisible();
  await expect(page.getByRole('button',{name:'Fermer le menu'})).toBeFocused();
  await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).toHaveCount(0);await expect(menu).toBeFocused();
  await menu.click();await page.getByRole('button',{name:/Thème automatique/}).click();
  await expect(page.locator('.app')).toHaveClass(/dark/);await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await page.reload();await expect(page.locator('.app')).toHaveClass(/dark/);
  await page.getByRole('button',{name:'Ouvrir le menu principal'}).click();await page.getByRole('button',{name:/Thème sombre/}).click();
  await expect(page.locator('.app')).not.toHaveClass(/dark/);await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  await page.getByRole('button',{name:/Thème clair/}).click();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
});

test('category flip and map controls respond; drawer navigation preserves browser history',async({page})=>{
  await page.setViewportSize({width:1280,height:900});await page.goto('/#home');
  await page.getByRole('button',{name:/Voir les sous-catégories de Restaurants/}).click();
  await expect(page.getByRole('button',{name:/Explorer cette catégorie/}).first()).toBeVisible();
  await page.getByRole('button',{name:/Retour à Restaurants/}).click();
  await page.getByRole('button',{name:'Ouvrir le menu principal'}).click();await page.getByRole('button',{name:/Livraison/}).last().click();
  await expect(page.getByRole('heading',{name:'Mes livraisons'})).toBeVisible();expect(new URL(page.url()).hash).toBe('#delivery');
  await page.goBack();await expect(page.getByRole('heading',{name:/La ville/})).toBeVisible();
  await page.goto('/#search');await page.getByRole('button',{name:'Zoom avant'}).click();
  await expect(page.locator('.map-canvas')).toHaveAttribute('style',/1\.12/);
  await page.getByRole('button',{name:'Masquer les noms sur la carte'}).click();await expect(page.locator('.map-canvas')).toHaveClass(/labels-hidden/);
  await page.getByRole('button',{name:'Réinitialiser la vue'}).click();await expect(page.locator('.map-canvas')).toHaveAttribute('style',/--mock-zoom: 1/);
});

test('all main pages have no serious axe violations in light and dark themes at mobile width',async({page})=>{
  const tags=['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'];
  for(const view of pages){
    await page.setViewportSize({width:390,height:844});
    for(const scheme of ['light','dark'] as const){
      await page.emulateMedia({colorScheme:scheme});
      await page.goto(`/${view.hash}`);
      const result=await new AxeBuilder({page}).withTags(tags).analyze();
      const serious=result.violations.filter(item=>item.impact==='critical'||item.impact==='serious');
      expect(serious,`${view.hash} ${scheme}: ${JSON.stringify(serious.map(item=>({id:item.id,nodes:item.nodes.map(node=>({target:node.target,summary:node.failureSummary}))})))}`).toEqual([]);
    }
  }
});

test('home has no serious automated accessibility violations in light and dark themes',async({page})=>{
  await page.setViewportSize({width:390,height:844});await page.goto('/#home');
  const tags=['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'];
  const light=await new AxeBuilder({page}).withTags(tags).analyze();
  expect(light.violations.filter(item=>item.impact==='critical'||item.impact==='serious')).toEqual([]);
  await page.getByRole('button',{name:'Ouvrir le menu principal'}).click();await page.getByRole('button',{name:/Thème automatique/}).click();await page.getByRole('button',{name:'Fermer le menu'}).click();
  const dark=await new AxeBuilder({page}).withTags(tags).analyze();
  expect(dark.violations.filter(item=>item.impact==='critical'||item.impact==='serious')).toEqual([]);
});

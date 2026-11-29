import wateringCan from '../assets/game/props/interface/copper-watering-can.webp';
import fertilizer from '../assets/game/props/interface/fertilizer-crock.webp';
import weeds from '../assets/game/props/interface/pulled-weeds.webp';
import beetle from '../assets/game/props/interface/leaf-beetle.webp';
import accelerator from '../assets/game/props/interface/growth-accelerator.webp';
import blueprint from '../assets/game/props/interface/teahouse-blueprint.webp';
import shopTools from '../assets/game/ui/vignettes/shop-tools.webp';
import shopFruits from '../assets/game/ui/vignettes/shop-fruits.webp';
import shopPlans from '../assets/game/ui/vignettes/shop-plans.webp';
import shopGoods from '../assets/game/ui/vignettes/shop-goods.webp';
import teahouse from '../assets/game/ui/vignettes/build-teahouse.webp';
import fence from '../assets/game/ui/vignettes/build-bamboo-fence.webp';
import ranch from '../assets/game/ui/vignettes/ranch-gate.webp';

export const illustratedProps: Partial<Record<string, string>> = {
  'watering-can': wateringCan,
  fertilizer,
  weed: weeds,
  pest: beetle,
  accelerator,
  'teahouse-plan': blueprint,
};

const shopIllustrations = {
  tool: shopTools,
  fruit: shopFruits,
  blueprint: shopPlans,
  stall: shopGoods,
};

function villageVignette(url: string, className: string): string {
  return `<img class="panel-vignette ${className}" src="${url}" width="816" height="272" alt="" decoding="async">`;
}

export const illustratedProjects = {
  teahouse: villageVignette(teahouse, 'project-vignette'),
  fence: villageVignette(fence, 'project-vignette'),
  ranch: villageVignette(ranch, 'ranch-vignette'),
};

export function shopVignette(category: keyof typeof shopIllustrations): string {
  return villageVignette(shopIllustrations[category], 'shop-vignette');
}

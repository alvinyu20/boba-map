# Tag taxonomy

_Generated from `data/taxonomy.json` (v0.2, updated 2026-12-11) by `scripts/gen_taxonomy_doc.py`. Don't edit by hand. Edit the JSON and re-run._

Each tag on a shop is written `group:id` (e.g. `drink:brown-sugar`) with a level:

- **offers**: On the menu
- **specialty**: Known for it (signature section, in the name, large share of menu, or repeatedly called out by press)

## Drink styles (`drink:`)

| id | Label | Matching keywords |
|---|---|---|
| `milk-tea` | Classic milk tea | milk tea, pearl milk tea, 奶茶, 珍奶 |
| `fresh-milk-tea` | Fresh milk / tea latte | fresh milk, tea latte, 鮮奶茶, 拿鐵 |
| `brown-sugar` | Brown sugar | brown sugar, tiger, dirty boba, 黑糖 |
| `fruit-tea` | Fruit tea | passion fruit, mango, lychee, grapefruit, peach, 水果茶 |
| `pure-tea` | Straight brewed tea | brewed tea, pure tea, original tea, 原味茶 |
| `cheese-foam` | Cheese foam / milk cap | cheese foam, cream cap, sea salt cream, mousse, 奶蓋 |
| `slush` | Slush / smoothie | slush, smoothie, blended, frostie, frappé, snow, 冰沙 |
| `yogurt` | Yogurt / Yakult | yogurt, Yakult, 養樂多, 優格 |
| `matcha` | Matcha | matcha, 抹茶 |
| `hojicha` | Hojicha | hojicha, roasted green tea, 焙茶 |
| `taro` | Taro | taro, 芋頭 |
| `ube` | Ube | ube, purple yam |
| `thai-tea` | Thai tea | Thai tea, cha yen |
| `hk-milk-tea` | Hong Kong–style milk tea | HK milk tea, Hong Kong milk tea, 港式奶茶 |
| `lemon-tea` | Lemon / citrus tea | lemon tea, hand-pounded lemon, kumquat, 檸檬 |
| `winter-melon` | Winter melon | winter melon, wintermelon, 冬瓜 |
| `okinawa-hokkaido` | Okinawa / Hokkaido | Okinawa, Hokkaido, kokuto |
| `creme-brulee` | Crème brûlée | brulee, brûlée, 烤布蕾 |
| `coffee` | Coffee drinks | coffee, espresso, Vietnamese coffee, cà phê |
| `hot-drinks` | Hot drinks | hot, warm, 熱 |

## Toppings (`topping:`)

| id | Label | Matching keywords |
|---|---|---|
| `tapioca` | Tapioca pearls | boba, pearls, tapioca, 珍珠 |
| `mini-pearls` | Mini pearls | mini boba, small pearls, 粉圓 |
| `crystal-boba` | Crystal boba | crystal, white pearl, agar, 寒天 |
| `popping-boba` | Popping boba | popping, bursting |
| `grass-jelly` | Grass jelly | grass jelly, herbal jelly, 仙草 |
| `pudding` | Pudding | pudding, custard, 布丁 |
| `aiyu` | Aiyu jelly | aiyu, 愛玉 |
| `red-bean` | Red bean | red bean, azuki, 紅豆 |
| `taro-balls-mochi` | Taro balls / mochi | taro balls, mochi, 芋圓, 麻糬 |
| `coconut-jelly` | Coconut jelly | coconut jelly, nata de coco, 椰果 |
| `fruit-jelly` | Fruit / tea jellies | lychee jelly, mango jelly, rainbow jelly, tea jelly |
| `aloe` | Aloe vera | aloe |
| `sago` | Sago | sago, 西米 |
| `cookie-crumble` | Cookie crumble | Oreo, cookie crumble |

## Tea bases (`tea:`)

| id | Label | Matching keywords |
|---|---|---|
| `black` | Black tea | black, Assam, Ceylon, 紅茶 |
| `jasmine-green` | Jasmine / green | jasmine, green, 茉莉, 綠茶 |
| `oolong` | Oolong | oolong, four seasons, tieguanyin, high mountain, 烏龍, 四季春, 鐵觀音 |
| `roasted` | Roasted / dark tea | roasted oolong, 焙, 熟成 |
| `earl-grey` | Earl Grey | Earl Grey, bergamot, 伯爵 |
| `buckwheat-barley` | Buckwheat / barley | buckwheat, barley, genmaicha, 蕎麥, 麥茶 |
| `herbal` | Herbal / floral | rooibos, butterfly pea, chrysanthemum, hibiscus, osmanthus, rose |

## Options & dietary (`option:`)

| id | Label | Matching keywords |
|---|---|---|
| `adjustable-sugar` | Adjustable sweetness | sugar level, sweetness, 甜度 |
| `adjustable-ice` | Adjustable ice | ice level, less ice, 冰塊 |
| `non-dairy` | Non-dairy milk | oat, almond, soy, coconut milk, dairy free |
| `lactose-free` | Lactose-free | lactose-free, lactose free |
| `alt-sweetener` | Sugar-free / alt sweetener | stevia, monk fruit, sugar-free |
| `caffeine-free` | Caffeine-free drinks | caffeine-free, decaf, herbal, kids menu |

## Shop style (`shop:`)

| id | Label | Matching keywords |
|---|---|---|
| `chain-taiwan` | Taiwanese chain |  |
| `chain-china` | Mainland China chain |  |
| `chain-other` | Other chain |  |
| `independent` | Independent / local |  |
| `tea-house` | Tea-focused shop | loose leaf, tea house |
| `food` | Serves food | popcorn chicken, banh mi, snacks |
| `dessert` | Desserts | waffle, shaved ice, bingsu, mochi donut, ice cream, cake |
| `build-your-own` | Build-your-own | self-serve |
| `boba-side` | Boba isn't the main business |  |
| `study-friendly` | Study-friendly seating | _manual only_ |
| `late-night` | Open late |  |

## Tea & ingredient quality (`quality:`)

_Positive signals only. Each needs explicit evidence (see docs/DATA_AND_TAGGING.md)._

| id | Label | Matching keywords |
|---|---|---|
| `brewed-tea` | Tea brewed fresh | freshly brewed, brewed to order, brewed in-house, no powder |
| `loose-leaf` | Loose / whole-leaf tea | loose leaf, whole leaf, tea leaves |
| `named-tea` | Named origin or cultivar | Alishan, Dong Ding, Jin Xuan, Four Seasons, Da Hong Pao, high mountain, 阿里山, 凍頂, 金萱 |
| `real-fruit` | Real fruit | fresh fruit, real fruit, fruit pulp, freshly cut |
| `fresh-milk` | Real milk (not creamer) | fresh milk, whole milk, organic milk, 鮮奶 |
| `real-taro-ube` | Real taro / ube | taro paste, fresh taro, ube puree, ube jam, 芋泥 |
| `house-made` | House-made syrups / toppings | house-made, house made, homemade, in-house |
| `handmade-boba` | Boba made in-house | handmade boba, house-made boba |
| `taste-verified` | Taste-verified | _manual only_ |

## Tea Quality rating (computed, never typed in)

- **Taste-verified**: At least one logged tasting with tea flavor ≥ 4/5
- **Strong signals**: 2+ quality tags with confidence ≥ 0.7
- **Some signals**: 1 quality tag with confidence ≥ 0.7
- **Unknown**: No evidence either way (not the same as powdered)

# 语言国旗球（SVG）

`src/support/dd-lang.ts` 中语言列表所用的圆形国旗图标，`viewBox="-16 -16 544 544"`（默认 64px），由 `TiIcon` 以 `type: "svg", link: false` 内联渲染。圆形直径 512，四周各留 16 单位透明余量，避免在 18px/125% 缩放等非整数尺寸下贴边被 SVG 视口裁掉最后一排像素；另有一圈极细深色描边（r=252、`stroke-opacity=.18`），让白底和深色主题下的球面轮廓都清晰。

| 文件 | 语言 | 画面 |
|---|---|---|
| `flag-cn.svg` | zh-cn 简体中文 | 五星红旗（官方五星位置） |
| `flag-hk.svg` | zh-hk 繁體中文 | 紫荆花旗（含红色五角星与花脉） |
| `flag-us.svg` | en-us English (US) | 13 条纹 + 50 星 |
| `flag-au.svg` | en-au English (AU) | 澳大利亚旗（米字旗 + 联邦星 + 南十字） |
| `flag-uk.svg` | en-uk English | 米字旗（源文件为 `gb`） |
| `flag-jp.svg` | ja-jp 日本語 | 日章旗 |
| `flag-kr.svg` | ko-kr 한국어 | 太极旗（红蓝太极 + 四卦） |
| `flag-de.svg` | de-de Deutsch | 黑红金三色旗 |
| `flag-fr.svg` | fr-fr Français | 蓝白红三色旗 |
| `flag-in.svg` | hi-in हिन्दी | 印度旗（三色 + 24 辐法轮） |
| `flag-sa.svg` | ar-sa العربية | 沙特阿拉伯旗（清真言 + 宝剑；阿拉伯语常用代表旗） |

- 旗面来源（均 MIT）：
  - [lipis/flag-icons](https://github.com/lipis/flag-icons)：`cn/hk/us/gb/jp/kr/de/fr/in/sa` 的 `flags/4x3/*.svg`，版权与许可见 [LICENSE.flag-icons](./LICENSE.flag-icons)；US 的 50 星按官方 6/5 交错排布重新生成。
  - [HatScripts/circle-flags](https://github.com/HatScripts/circle-flags)：`flags/au.svg`，版权与许可见 [LICENSE.circle-flags](./LICENSE.circle-flags)；它已按圆形构图。
- 本地调整：统一主色（红 `#d80027`、蓝 `#0052b4`、黑 `#2b2b2b`、金 `#ffce00`/`#ffda44` 等）；按圆形重新取景；叠加无 `filter` 的径向明暗 + 左上高光椭圆 + 白色细边高光 + 深色细描边。未使用位图、外链或字体。
- 每个 SVG 内的 id 都带 `flag-<code>-` 前缀（HK 花瓣 `flag-hk-petal`、KR `flag-kr-b/c`、IN `flag-in-a..d`、US `flag-us-star`），同页多面旗帜同时出现时不会串 id。
- 修改图标后需重新检查 `dd-lang.ts` 的 `?raw` 引入以及 `TiDropTag`（含顶栏语言切换）的显示效果。

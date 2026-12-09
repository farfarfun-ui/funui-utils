# @farfarfun-ui/utils

`farfarfun-ui` 通用 TypeScript 工具函数与 Vue 3 Composables 库（原生 TypeScript 模块化源码，同时提供 ESM / CJS 与完整类型声明）。

## 安装

```bash
pnpm add @farfarfun-ui/utils
```

## 快速上手

```ts
import {
  cloneDeep,
  debounce,
  formatBytes,
  handleTree,
  storageLocal,
  useDark,
  withInstall
} from "@farfarfun-ui/utils";

// 1. 深度克隆 & 树结构构造
const copy = cloneDeep({ a: 1, b: [2, 3] });
const tree = handleTree(
  [
    { id: 1, parentId: 0, name: "Root" },
    { id: 2, parentId: 1, name: "Child" }
  ],
  "id",
  "parentId"
);

// 2. 防抖与存储封装
const onSearch = debounce((keyword: string) => console.log(keyword), 300);
storageLocal().setItem("theme", { dark: true });

// 3. Vue 3 Composables
const { isDark } = useDark();
```

## 功能模块一览

| 模块 | 能力说明 | 常用导出 |
| --- | --- | --- |
| **类型守卫与校验** (`is.ts`) | 运行时类型判断、常用业务格式校验与运行环境判断 | `isObject`、`isPlainObject`、`isArray`、`isFunction`、`isString`、`isNumber`、`isBoolean`、`isEmpty`、`isAllEmpty`、`isNullOrUnDef`、`isUrl`、`isPhone`、`isEmail`、`isHex`、`isJSON`、`isClient`、`isBrowser` |
| **字符串处理** (`string.ts`) | 空白清理、命名风格转换、子串截取与脱敏 | `removeAllSpace`、`nameCamelize`、`nameHyphenate`、`subBefore`、`subAfter`、`subBetween`、`subTextAddEllipsis`、`hideTextAtIndex`、`splitNum` |
| **数学与时间** (`math-date.ts`) | 金额分元转换、防精度丢失四则运算、字节格式化与日期处理 | `centsToDollars`、`dollarsToCents`、`priceToThousands`、`priceUppercase`、`addition`、`subtraction`、`multiplication`、`divisionOperation`、`formatBytes`、`dateFormat`、`getCurrentDate`、`getTime` |
| **对象、数组与树** (`object-array-tree.ts`) | 深拷贝、深比较、空值清洗、数组工具与树结构转换 | `cloneDeep`、`deepEqual`、`isEqual`、`cleanObject`、`delObjectProperty`、`getKeyList`、`intersection`、`shuffleArray`、`handleTree`、`buildHierarchyTree`、`deleteChildren`、`extractPathList`、`getNodeByUniqueId`、`appendFieldByUniqueId` |
| **浏览器与 DOM** (`browser.ts`) | 防抖节流、DOM class、颜色计算、坐标纠偏、文件下载、Storage 封装、SVG 解析与 UUID | `delay`、`debounce`、`throttle`、`hasClass`、`addClass`、`removeClass`、`toggleClass`、`hexToRgb`、`rgbToHex`、`darken`、`lighten`、`downloadByData`、`downloadByBase64`、`downloadByUrl`、`storageLocal`、`storageSession`、`copyTextToClipboard`、`getSvgInfo`、`getQueryMap`、`deviceDetection`、`buildUUID` |
| **网络与剪贴板** (`network.ts`) | 异步剪贴板（含弹窗焦点陷阱降级）、`Content-Disposition` 文件名解析、自动重连心跳 `WebSocketClient` | `copyText`、`parseContentDispositionFilename`、`WebSocketClient` |
| **Vue 3 Composables** (`hooks.ts`) | 组件安装包装、暗黑模式、ECharts 自适应、ResizeObserver、拖拽、水印、滚动与外链加载 | `withInstall`、`withNoopInstall`、`withInstallFunction`、`useDark`、`useECharts`、`useResizeObserver`、`useDraggable`、`useWatermark`、`useScrollTo`、`useCopyToClipboard`、`useLoader`、`useGlobal`、`useAttrs` |

## 常用场景示例

### 树结构构造（支持嵌套父对象）

```ts
import { handleTree } from "@farfarfun-ui/utils";

// 支持 id / parentId 字段，也兼容 parent 为 { pk: 1 } 或 { id: 1 } 的嵌套对象
const tree = handleTree(rows, "pk", "parent", "children");
```

### ECharts 响应式封装

```ts
import { ref } from "vue";
import { useECharts } from "@farfarfun-ui/utils";

const chartRef = ref<HTMLDivElement>();
const { setOptions } = useECharts(chartRef);
setOptions({
  xAxis: { type: "category", data: ["Mon", "Tue"] },
  yAxis: { type: "value" },
  series: [{ type: "bar", data: [120, 200] }]
});
```

### 页面水印

```ts
import { onBeforeUnmount, onMounted } from "vue";
import { useWatermark } from "@farfarfun-ui/utils";

const { setWatermark, clear } = useWatermark();
onMounted(() => setWatermark("farfarfun-ui"));
onBeforeUnmount(() => clear());
```

## 开发与校验

```bash
pnpm run build      # tsup 构建 ESM + CJS + .d.ts
pnpm run typecheck  # tsc --noEmit
pnpm run test       # vitest run -c test/vitest.config.ts
```

## License

MIT（保留上游 MIT 许可声明，详见 [LICENSE](./LICENSE)）。

import {
  computed,
  getCurrentInstance,
  getCurrentScope,
  h,
  isProxy,
  isRef,
  nextTick,
  onBeforeMount,
  onBeforeUnmount,
  onMounted,
  onScopeDispose,
  onUnmounted,
  reactive,
  ref,
  resolveComponent,
  shallowRef,
  toValue,
  unref,
  watch,
  watchEffect,
  type App,
  type Component
} from "vue";
import {
  isArray,
  isBoolean,
  isBrowser,
  isDef,
  isFunction,
  isNumber,
  isString
} from "./is";
import { arrayAnyExist, entries } from "./object-array-tree";
import { copyTextToClipboard, debounce, delay } from "./browser";
import type {
  AppendDataOpts,
  ArgsDraggable,
  AttrParams,
  DarkOptions,
  DataURL,
  EaseInOutQuadOptions,
  EchartGlobalProperties,
  EchartOptions,
  ElementRef,
  LoadOpts,
  LoadResult,
  OptionsParams,
  OptionsScript,
  Recordable,
  RefValue,
  SFCInstallWithContext,
  SFCWithInstall,
  ScrollOptions,
  ToolTipType,
  UseResizeObserverOptions,
  UtilsEChartsOption,
  attr
} from "./types";

const NOOP = () => {};

export const withInstall = <T, E extends Record<string, any>>(
  main: T,
  extra?: E
): SFCWithInstall<T> & E => {
  (main as SFCWithInstall<T>).install = (app: App): void => {
    for (const comp of [main, ...Object.values(extra ?? {})]) {
      app.component((comp as any).name, comp as any);
    }
  };
  if (extra) {
    for (const [key, comp] of Object.entries(extra)) {
      (main as any)[key] = comp;
    }
  }
  return main as SFCWithInstall<T> & E;
};

export const withNoopInstall = <T>(component: T): SFCWithInstall<T> => {
  (component as SFCWithInstall<T>).install = NOOP;
  return component as SFCWithInstall<T>;
};

export const withInstallFunction = <T>(
  fn: T,
  name: string
): SFCInstallWithContext<T> => {
  (fn as SFCWithInstall<T>).install = (app: App) => {
    (fn as SFCInstallWithContext<T>)._context = app._context;
    app.config.globalProperties[name] = fn;
  };
  return fn as SFCInstallWithContext<T>;
};

function tryOnUnmounted(fn: () => void) {
  if (getCurrentInstance()) onUnmounted(fn);
}

function tryOnScopeDispose(fn: () => void): boolean {
  if (getCurrentScope()) {
    onScopeDispose(fn);
    return true;
  }
  return false;
}

function unrefElement(elRef: any) {
  const plain = toValue(elRef);
  return plain?.$el ?? plain;
}

const DEFAULT_EXCLUDE_KEYS = ["class", "style"];
const LISTENER_PREFIX = /^on[A-Z]/;

export function useAttrs(
  params: AttrParams = {}
): RefValue<Recordable> | Record<string, never> {
  const instance = getCurrentInstance();
  if (!instance) return {};
  const { excludeListeners = false, excludeKeys = [] } = params;
  const attrs = shallowRef<Recordable>({});
  const allExcludeKeys = excludeKeys.concat(DEFAULT_EXCLUDE_KEYS);
  instance.attrs = reactive(instance.attrs);
  watchEffect(() => {
    const res = entries(instance.attrs).reduce((acm, [key, val]) => {
      if (
        !allExcludeKeys.includes(key) &&
        !(excludeListeners && LISTENER_PREFIX.test(key))
      ) {
        acm[key] = val;
      }
      return acm;
    }, {} as Recordable);
    attrs.value = res;
  });
  return attrs;
}

export const useDynamicComponent = (component: string): Component =>
  h(resolveComponent(component)) as unknown as Component;

export const useCopyToClipboard = (defaultValue = "") => {
  const clipboardValue = shallowRef(defaultValue);
  const copied = shallowRef(false);

  watch(
    clipboardValue,
    (val: any = defaultValue) => {
      let str = isProxy(val) || isRef(val) ? unref(val) : val;
      str = str.trim().length === 0 ? defaultValue : str;
      copied.value = str.length > 0 ? copyTextToClipboard(str) : false;
    },
    { flush: "sync" }
  );

  return {
    clipboardValue,
    copied,
    update: (value: string | RefValue<string>) => {
      clipboardValue.value =
        isProxy(value) || isRef(value) ? unref(value as any) : value;
      const str =
        clipboardValue.value.trim().length === 0
          ? defaultValue
          : clipboardValue.value;
      copied.value = str.length > 0 ? copyTextToClipboard(str) : false;
    }
  };
};

export const useDark = (options?: DarkOptions) => {
  const className = options?.className ?? "dark";
  const isDark = shallowRef(false);
  let observer: MutationObserver | undefined;

  const getTarget = () =>
    options?.selector
      ? options.selector === "html"
        ? document.documentElement
        : document.body
      : document.documentElement;

  const update = () => {
    isDark.value = getTarget().classList.contains(className);
  };

  const toggleDark = () => {
    getTarget().classList.toggle(className);
  };

  tryOnUnmounted(() => {
    if (observer) {
      observer.takeRecords();
      observer.disconnect();
    }
  });

  onBeforeMount(() => {
    const el = getTarget();
    update();
    observer = new MutationObserver(update);
    observer.observe(el, { attributes: true, attributeFilter: ["class"] });
  });

  return { isDark, toggleDark };
};

function addUnit(val: string | number, unit = "px"): string {
  if (!val) return "";
  if (isString(val)) return val;
  if (isNumber(val)) return `${val}${unit}`;
  console.warn("绑定值必须是字符串或数字");
  return "";
}

export const useDraggable = (
  targetRef: ElementRef<HTMLElement | undefined> | string,
  dragRef: ElementRef<HTMLElement | undefined> | string,
  args?: ArgsDraggable
) => {
  const dragRefStyle = args?.dragRefStyle ?? {
    cursor: "move",
    userSelect: "none"
  };
  const resize = args?.resize ?? true;
  const dragging = ref(false);
  const draggable = ref(true);
  const transform = reactive({ offsetX: 0, offsetY: 0 });
  let rafId: number | null = null;

  const resolveEl = (r: ElementRef<HTMLElement | undefined> | string) =>
    (isString(r) ? document.querySelector(r) : r.value) as HTMLElement | null;

  const onMousedown = (e: globalThis.MouseEvent) => {
    const downX = e.clientX;
    const downY = e.clientY;
    const { offsetX, offsetY } = transform;
    const target = resolveEl(targetRef);
    if (!target) return;
    const rect = target.getBoundingClientRect();
    const clientWidth = document.documentElement.clientWidth;
    const clientHeight = document.documentElement.clientHeight;
    const minLeft = -rect.left + offsetX;
    const minTop = -rect.top + offsetY;
    const maxLeft = clientWidth - rect.left - rect.width + offsetX;
    const maxTop = clientHeight - rect.top - rect.height + offsetY;

    const onMousemove = (ev: globalThis.MouseEvent) => {
      const moveX = Math.min(Math.max(offsetX + ev.clientX - downX, minLeft), maxLeft);
      const moveY = Math.min(Math.max(offsetY + ev.clientY - downY, minTop), maxTop);
      dragging.value = true;
      transform.offsetX = moveX;
      transform.offsetY = moveY;
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        target.style.transform = `translate(${addUnit(moveX)}, ${addUnit(moveY)})`;
      });
    };

    const onMouseup = () => {
      dragging.value = false;
      document.removeEventListener("mousemove", onMousemove);
      document.removeEventListener("mouseup", onMouseup);
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    document.addEventListener("mousemove", onMousemove);
    document.addEventListener("mouseup", onMouseup);
  };

  const onDraggable = () => {
    nextTick(() => {
      const target = resolveEl(targetRef);
      const drag = resolveEl(dragRef);
      if (drag && target) {
        if (dragRefStyle) {
          Object.keys(dragRefStyle).forEach(k => {
            (drag.style as any)[k] = (dragRefStyle as any)[k];
          });
        }
        drag.addEventListener("mousedown", onMousedown);
      }
    });
  };

  const offDraggable = () => {
    nextTick(() => {
      const target = resolveEl(targetRef);
      const drag = resolveEl(dragRef);
      if (drag && target) drag.removeEventListener("mousedown", onMousedown);
    });
  };

  const reset = () => {
    const target = resolveEl(targetRef);
    if (!target) return;
    transform.offsetX = 0;
    transform.offsetY = 0;
    target.style.transition = "transform 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)";
    nextTick(() => {
      target.style.transform = "none";
      const onEnd = () => {
        target.style.transition = "";
        target.removeEventListener("transitionend", onEnd);
      };
      target.addEventListener("transitionend", onEnd);
    });
  };

  const onResize = resize
    ? debounce(
        () => {
          if (dragging.value) return;
          const target = resolveEl(targetRef);
          if (!target) return;
          const rect = target.getBoundingClientRect();
          const cw = document.documentElement.clientWidth;
          const ch = document.documentElement.clientHeight;
          if (rect.left < 0 || rect.top < 0 || rect.right > cw || rect.bottom > ch) {
            reset();
          }
        },
        isBoolean(resize) ? 60 : resize
      )
    : false;

  const cleanup = () => {
    offDraggable();
    dragging.value = false;
    draggable.value = true;
    transform.offsetX = 0;
    transform.offsetY = 0;
  };

  const hasResize = isFunction(onResize);

  const init = () => {
    cleanup();
    onDraggable();
    if (isBrowser && hasResize) window.addEventListener("resize", onResize as any);
  };

  const open = () => {
    if (hasResize) window.removeEventListener("resize", onResize as any);
    offDraggable();
    dragging.value = false;
    draggable.value = true;
    onDraggable();
    if (isBrowser && hasResize) window.addEventListener("resize", onResize as any);
  };

  const close = () => {
    offDraggable();
    dragging.value = false;
    draggable.value = false;
    if (isBrowser && hasResize) window.removeEventListener("resize", onResize as any);
  };

  onBeforeUnmount(() => {
    cleanup();
    if (isBrowser) {
      if (hasResize) window.removeEventListener("resize", onResize as any);
      if (rafId !== null) cancelAnimationFrame(rafId);
    }
  });

  return { draggable, dragging, transform, init, open, close, reset };
};

export function useResizeObserver(
  target:
    | ElementRef<HTMLDivElement>
    | string
    | (ElementRef<HTMLDivElement> | string)[],
  callback: ResizeObserverCallback,
  options: UseResizeObserverOptions = {}
) {
  const { time = 40, box = "content-box", immediate = true } = options;
  let observer: ResizeObserver | null = null;
  let hasTriggered = !immediate;

  const debouncedCb = debounce((entriesList: any, obs: any) => {
    if (hasTriggered) callback(entriesList, obs);
    else hasTriggered = true;
  }, time);

  const stopObserver = () => {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
  };

  const queryAll = (sel: string) =>
    isBrowser ? Array.from(document.querySelectorAll(sel)) : [];

  const targets = computed(() =>
    typeof target === "string"
      ? queryAll(target)
      : Array.isArray(target)
        ? target.map(t => (typeof t === "string" ? queryAll(t) : unrefElement(t))).flat()
        : [unrefElement(target)]
  );

  let stopWatch: (() => void) | undefined;

  const restart = () => {
    if (!isBrowser) return;
    stopObserver();
    stopWatch?.();
    stopWatch = watch(
      targets,
      (els, _, onCleanup) => {
        if (window && els.length) {
          observer = new ResizeObserver(debouncedCb);
          els.forEach(el => {
            if (el) {
              observer!.observe(el, { box });
              if (!hasTriggered) {
                const rect = el.getBoundingClientRect();
                const synthetic: any = {
                  target: el,
                  contentRect: rect,
                  borderBoxSize: [{ inlineSize: rect.width, blockSize: rect.height }],
                  contentBoxSize: [{ inlineSize: rect.width, blockSize: rect.height }],
                  devicePixelContentBoxSize: [
                    { inlineSize: rect.width, blockSize: rect.height }
                  ]
                };
                callback([synthetic], observer!);
              }
            }
          });
          onCleanup(stopObserver);
        }
      },
      { immediate: true, flush: "post", deep: true }
    );
  };

  nextTick(() => {
    restart();
  });

  const stop = () => {
    stopObserver();
    stopWatch?.();
  };

  tryOnScopeDispose(stop);
  return { stop, restart };
}

export function useGlobal<T = Record<string, any>>(): T {
  const {
    appContext: {
      config: { globalProperties }
    }
  } = getCurrentInstance()!;
  return globalProperties as T;
}

export const useECharts = (
  elRef: ElementRef<HTMLDivElement>,
  options?: EchartOptions
) => {
  let globalPropName = "$echarts";
  const themeRef = options?.theme
    ? isProxy(options.theme) || isRef(options.theme)
      ? options.theme
      : ref(options.theme)
    : ref("default");
  const tooltipId = options?.tooltipId ?? "tooltipElement";
  const globalProps = useGlobal<Record<string, any>>();
  let echartsLib = globalProps.$echarts;
  if (!echartsLib) {
    Object.keys(globalProps).forEach(k => {
      if (globalProps?.[k]?.Axis && globalProps?.[k]?.ChartView) {
        echartsLib = globalProps[k];
        globalPropName = k;
      }
    });
  }

  let shouldWindowResize = true;
  let hasRootContainer = false;
  let instance: any = null;
  const cacheOptions = shallowRef<UtilsEChartsOption>({});
  const cacheEvents = shallowRef<OptionsParams[]>([]);

  const finalOptions = computed(() =>
    (themeRef as any).value !== "dark"
      ? cacheOptions.value
      : { backgroundColor: "transparent", ...cacheOptions.value }
  );

  function initChart(theme: any) {
    const el = unref(elRef as any);
    if (!el || !unref(el)) return;
    if (!echartsLib) {
      throw new Error("useECharts: echarts未绑定到globalProperties");
    }
    instance = echartsLib.init(el, theme, options);
  }

  function clear() {
    instance?.clear();
  }

  function resize() {
    instance?.resize();
  }

  function addTooltip(type: ToolTipType) {
    if (!type || !isBrowser) return;
    const html = document.querySelector("html")!;
    if (!document.getElementById(tooltipId)) {
      const div = document.createElement("div");
      div.setAttribute("id", tooltipId);
      div.style.display = "block";
      html.appendChild(div);
    }
    const tipEl = document.querySelector<HTMLDivElement>(`#${tooltipId}`)!;
    const showTip = (params: any) => {
      if (params?.targetType !== "axisLabel") return;
      tipEl.style.cssText = `
        padding: 5px;
        font-size: 12px;
        display: inline;
        border-radius: 4px;
        position: absolute;
        background-color: #303133;
        z-index: 99999;color: #fff;
        box-shadow: rgba(0, 0, 0, 0.3) 2px 2px 8px;
      `;
      tipEl.innerHTML = params?.value;
      html.onmousemove = ev => {
        tipEl.style.top = ev.pageY + 15 + "px";
        tipEl.style.left = ev.pageX - 10 + "px";
      };
    };

    instance?.on("mouseover", (params: any) => {
      if (
        (type === "x" && params.componentType === "xAxis") ||
        (type === "y" && params.componentType === "yAxis") ||
        (type.toString() === "true" && params.componentType?.includes("Axis"))
      ) {
        showTip(params);
      }
    });
    instance?.on("mouseout", () => {
      html.onmousemove = null;
      tipEl.style.cssText = "display:none";
    });
  }

  function setOptions(opts: UtilsEChartsOption, ...events: OptionsParams[]) {
    cacheOptions.value = opts;
    cacheEvents.value = events;
    if (unref(elRef as any)?.offsetHeight === 0) {
      delay().then(() => setOptions(unref(finalOptions), ...events));
      return;
    }
    nextTick(() => {
      delay().then(() => {
        if (!instance) initChart((themeRef as any).value);
        if (opts.clear ?? true) clear();
        instance?.setOption(unref(finalOptions));
        events.forEach(ev => {
          if (ev?.type !== "zrender" && typeof ev?.callback === "function") {
            instance?.on(ev.name, ev.query ? ev.query : "", (p: any) =>
              ev.callback(p)
            );
          }
          if (ev?.type === "zrender" && typeof ev?.callback === "function") {
            instance?.getZr().on(ev.name, (p: any) => {
              if (!p.target) ev.callback(p);
            });
          }
        });
        if (opts?.addTooltip) addTooltip(opts.addTooltip);
      });
    });
  }

  watch(
    () => (themeRef as any).value,
    newTheme => {
      if (instance) {
        instance.dispose();
        initChart(newTheme);
        setOptions(cacheOptions.value, ...cacheEvents.value);
      }
    }
  );

  function onWindowResize() {
    if (instance) {
      delay(cacheOptions.value?.delay ?? 300).then(() => resize());
    }
  }

  onMounted(() => {
    nextTick(() => {
      if (cacheOptions.value?.container) {
        const wait = cacheOptions.value?.delay ?? 40;
        useResizeObserver(cacheOptions.value.container, resize, { time: wait });
        hasRootContainer = arrayAnyExist(
          ["body", "html", "document"],
          Array.of(cacheOptions.value.container).flat()
        );
        if (hasRootContainer) window.addEventListener("resize", onWindowResize);
      } else {
        shouldWindowResize = cacheOptions.value?.resize ?? true;
        if (shouldWindowResize) window.addEventListener("resize", onWindowResize);
      }
    });
  });

  tryOnUnmounted(() => {
    if (!cacheOptions.value?.container && shouldWindowResize) {
      window.removeEventListener("resize", onWindowResize);
    }
    if (cacheOptions.value?.container && hasRootContainer) {
      window.removeEventListener("resize", onWindowResize);
    }
    if (instance) {
      instance.dispose();
      instance = null;
      document.querySelector(`#${tooltipId}`)?.remove();
    }
  });

  return {
    echarts: echartsLib,
    setOptions,
    getInstance: () => {
      if (!instance) initChart((themeRef as any).value);
      return instance;
    },
    showLoading: (params?: LoadOpts) =>
      instance?.showLoading(params?.type ?? "default", params?.opts ?? {}),
    hideLoading: () => instance?.hideLoading(),
    clear,
    resize,
    getGlobalProperties: (): EchartGlobalProperties => ({
      name: globalPropName,
      value: echartsLib
    }),
    getDom: () => instance?.getDom(),
    getWidth: () => instance?.getWidth(),
    getHeight: () => instance?.getHeight(),
    getOption: () => instance?.getOption(),
    appendData: (opts: AppendDataOpts) => instance?.appendData(opts),
    getDataURL: (opts?: DataURL) => instance?.getDataURL(opts),
    getConnectedDataURL: (opts?: DataURL) => instance?.getConnectedDataURL(opts),
    addTooltip
  };
};

function genAssetId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

export function useLoader(destroy = true) {
  function load(
    opts: OptionsScript | OptionsScript[],
    kind: "css" | "script"
  ): Promise<LoadResult[]> | undefined {
    if (!isBrowser) return undefined;
    const list = (Array.isArray(opts) ? opts : [opts])
      .map(item =>
        (Array.isArray(item.src) ? item.src : [item.src]).map(src => {
          const selector =
            kind === "css" ? `link[href="${src}"]` : `script[src="${src}"]`;
          const existing = document.querySelector(selector);
          let node: HTMLLinkElement | HTMLScriptElement;
          if (existing) {
            node = existing.cloneNode(false) as any;
            existing.replaceWith(node);
          } else {
            if (kind === "css") {
              node = document.createElement("link");
              node.rel = "stylesheet";
              node.href = src;
            } else {
              node = document.createElement("script");
              node.type = "text/javascript";
              node.src = src;
            }
            node.id = genAssetId(
              kind === "css" ? "funui-utils-css" : "funui-utils-script"
            );
            const mount =
              item.element instanceof HTMLElement
                ? item.element
                : document[item.element ?? (kind === "css" ? "head" : "body")];
            mount.appendChild(node);
          }
          return new Promise<LoadResult>((resolve, reject) => {
            node.onload = () => resolve({ src, message: "加载成功" });
            node.onerror = () => reject({ src, message: "加载失败" });
          });
        })
      )
      .flat();
    return Promise.all(list);
  }

  tryOnUnmounted(() => {
    if (isBrowser && destroy) {
      document
        .querySelectorAll(
          'link[id^="funui-utils-css"], script[id^="funui-utils-script"]'
        )
        .forEach(el => el.remove());
    }
  });

  return {
    loadCss: (opts: OptionsScript | OptionsScript[]) => load(opts, "css"),
    loadScript: (opts: OptionsScript | OptionsScript[]) => load(opts, "script")
  };
}

export const easeInOutQuad = ({
  timeElapsed,
  startValue,
  byValue,
  duration
}: EaseInOutQuadOptions): number => {
  let t = timeElapsed / (duration / 2);
  if (t < 1) return (byValue / 2) * t ** 2 + startValue;
  return (-byValue / 2) * (--t * (t - 2) - 1) + startValue;
};

export const useScrollTo = (options: ScrollOptions) => {
  const elRef = isProxy(options.el) ? options.el : ref(options.el);
  const to = options.to;
  const directions = options.directions;
  const duration = options?.duration ?? 0;
  const isActive = shallowRef(false);
  let rafId: number | null = null;

  const animate = () => {
    const el = elRef.value;
    if (!el) return;
    if (rafId !== null) cancelAnimationFrame(rafId);
    const maxY = el.scrollHeight - el.clientHeight;
    const maxX = el.scrollWidth - el.clientWidth;
    const target = Math.max(
      0,
      Math.min(to, directions === "scrollTop" ? maxY : maxX)
    );
    if (duration === 0 || el[directions] === target) {
      el[directions] = target;
      if (options.callback && isFunction(options.callback)) {
        options.callback(duration === 0 ? "滚动完毕" : "无需滚动");
      }
      return;
    }
    const startVal = el[directions];
    const change = target - startVal;
    const increment = Math.max(1, duration / 60);
    let currentTime = 0;

    const step = () => {
      currentTime += increment;
      el[directions] = easeInOutQuad({
        timeElapsed: currentTime,
        startValue: startVal,
        byValue: change,
        duration
      });
      if (currentTime < duration) {
        rafId = requestAnimationFrame(step);
      } else {
        el[directions] = target;
        rafId = null;
        if (options.callback && isFunction(options.callback)) {
          options.callback("滚动完毕");
        }
      }
    };
    rafId = requestAnimationFrame(step);
  };

  return {
    start: () => {
      if (!isActive.value) {
        isActive.value = true;
        animate();
      }
    },
    stop: () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      isActive.value = false;
    }
  };
};

const WATERMARK_SYMBOL = Symbol("watermark-dom");

export const useWatermark = (
  appendEl: ElementRef<HTMLElement | null> = ref(
    isBrowser ? document.body : null
  ) as any,
  resizeReDraw = false
) => {
  const id = WATERMARK_SYMBOL.toString();
  const watermarkEl = shallowRef<HTMLDivElement>();

  const loadImage = (src: string) =>
    new Promise<HTMLImageElement>((resolve, reject) => {
      if (!isBrowser) return reject();
      const img = new Image();
      if (new URL(src, window.location.href).origin !== window.location.origin) {
        img.crossOrigin = "anonymous";
        img.referrerPolicy = "no-referrer";
      }
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });

  const clear = () => {
    const domId = unref(watermarkEl);
    watermarkEl.value = undefined;
    const el = unref(appendEl as any);
    if (el && domId && domId.parentNode === el) {
      el.removeChild(domId);
    }
  };

  function createBase64(str: string, watermarkAttr?: attr): Promise<string> {
    if (!isBrowser) return Promise.resolve("");
    const width = watermarkAttr?.width ?? 250;
    const height = watermarkAttr?.height ?? 100;
    const verticalOffset = watermarkAttr?.verticalOffset ?? 0;
    const canvasWidth = width * 2;
    const canvasHeight = height + verticalOffset;

    return new Promise(resolve => {
      const canvas = document.createElement("canvas");
      canvas.width = canvasWidth;
      canvas.height = canvasHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) return resolve("");

      const drawText = (ox: number, oy: number) => {
        const rad = ((watermarkAttr?.rotate ?? -10) * Math.PI) / 180;
        ctx.save();
        ctx.translate(ox + width / 2, oy + height / 2);
        ctx.rotate(rad);
        if (watermarkAttr?.globalAlpha) {
          ctx.globalAlpha = watermarkAttr.globalAlpha;
        }
        if (watermarkAttr?.shadowConfig) {
          const [blur, color, x, y] = watermarkAttr.shadowConfig;
          ctx.shadowBlur = blur;
          ctx.shadowColor = color ?? "#000000";
          ctx.shadowOffsetX = x ?? 0;
          ctx.shadowOffsetY = y ?? 0;
        }
        ctx.font =
          watermarkAttr?.font ??
          "normal 16px Arial, 'Courier New', 'Droid Sans', sans-serif";
        const defaultAlign: CanvasTextAlign = str.includes(
          watermarkAttr?.wrap ?? "、"
        )
          ? "center"
          : "left";
        const align = watermarkAttr?.textAlign ?? defaultAlign;
        ctx.textAlign = align;
        ctx.textBaseline = "middle";
        if (watermarkAttr?.gradient && isArray(watermarkAttr.gradient)) {
          const grad = ctx.createLinearGradient(0, 0, width, 0);
          watermarkAttr.gradient.forEach(item => {
            grad.addColorStop(item.value, item.color);
          });
          ctx.fillStyle = grad;
        } else {
          ctx.fillStyle = watermarkAttr?.color ?? "rgba(128, 128, 128, 0.3)";
        }
        const lines = str.split(watermarkAttr?.wrap ?? "、");
        const lineHeight = watermarkAttr?.lineHeight ?? 20;
        const startY = -((lines.length * lineHeight) / 2) + lineHeight / 2;
        lines.forEach((line, idx) => {
          const xPos =
            align === "left" || align === "start"
              ? -width / 4
              : align === "right" || align === "end"
                ? width / 4
                : 0;
          ctx.fillText(line, xPos, startY + idx * lineHeight);
        });
        ctx.restore();
      };

      const image = watermarkAttr?.image;
      if (image) {
        loadImage(image)
          .then(img => {
            const iw = watermarkAttr?.imageWidth ?? img.width;
            const ih = watermarkAttr?.imageHeight ?? img.height;
            const rad = ((watermarkAttr?.rotate ?? -10) * Math.PI) / 180;
            ctx.save();
            ctx.translate(width / 2, height / 2);
            ctx.rotate(rad);
            ctx.drawImage(img, -iw / 2, -ih / 2, iw, ih);
            ctx.restore();
            ctx.save();
            ctx.translate(width + width / 2, verticalOffset + height / 2);
            ctx.rotate(rad);
            ctx.drawImage(img, -iw / 2, -ih / 2, iw, ih);
            ctx.restore();
            resolve(canvas.toDataURL("image/png"));
          })
          .catch(() => {
            drawText(0, 0);
            drawText(width, verticalOffset);
            resolve(canvas.toDataURL("image/png"));
          });
      } else {
        drawText(0, 0);
        drawText(width, verticalOffset);
        resolve(canvas.toDataURL("image/png"));
      }
    });
  }

  function updateWatermark(
    options: { width?: number; height?: number; str?: string; attr?: attr } = {}
  ) {
    const el = unref(watermarkEl);
    if (!el) return;
    if (isDef(options.width)) el.style.width = `${options.width}px`;
    if (isDef(options.height)) el.style.height = `${options.height}px`;
    if (isDef(options.str)) {
      createBase64(options.str, options.attr).then(url => {
        el.style.background = `url(${url}) left top repeat`;
      });
    }
  }

  const onResize = debounce(() => {
    const el = unref(appendEl as any);
    if (!el) return;
    updateWatermark({ height: el.clientHeight, width: el.clientWidth });
  });

  const createWatermark = (str: string, watermarkAttr?: attr) => {
    if (!isBrowser) return;
    if (unref(watermarkEl)) {
      updateWatermark({ str, attr: watermarkAttr });
      return id;
    }
    const el = unref(appendEl as any);
    const div = document.createElement("div");
    watermarkEl.value = div;
    div.id = id;
    div.style.pointerEvents = "none";
    div.style.top = "0px";
    div.style.left = "0px";
    div.style.position = el === document.body ? "fixed" : "absolute";
    div.style.zIndex = watermarkAttr?.zIndex ?? "100000";
    if (!el) return id;
    updateWatermark({
      str,
      width: el.clientWidth,
      height: el.clientHeight,
      attr: watermarkAttr
    });
    if (!el.style.position) el.style.position = "relative";
    el.appendChild(div);
    return id;
  };

  function observeForever(str: string, watermarkAttr?: attr) {
    const el = unref(appendEl as any);
    if (!el) return;
    new MutationObserver(mutations => {
      if (
        mutations[0]?.removedNodes[0] &&
        (mutations[0].removedNodes[0] as HTMLElement).id === id
      ) {
        watermarkEl.value = undefined;
        createWatermark(str, watermarkAttr);
      }
    }).observe(el, {
      childList: true,
      attributes: true,
      characterData: true,
      subtree: true
    });
  }

  function setWatermark(str: string, watermarkAttr?: attr) {
    if (!isBrowser) return;
    createWatermark(str, watermarkAttr);
    if (resizeReDraw) window.addEventListener("resize", onResize);
    if (watermarkAttr?.forever) observeForever(str, watermarkAttr);
    tryOnUnmounted(clear);
  }

  tryOnUnmounted(() => {
    if (isBrowser && resizeReDraw) {
      window.removeEventListener("resize", onResize);
    }
  });

  return { clear, setWatermark };
};

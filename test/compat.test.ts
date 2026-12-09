import { describe, expect, it } from "vitest";
import * as utils from "../dist/index.mjs";

const REQUIRED_EXPORTS = [
  "cloneDeep",
  "withInstall",
  "isAllEmpty",
  "deviceDetection",
  "getKeyList",
  "isFunction",
  "delay",
  "useGlobal",
  "storageLocal",
  "useDark",
  "useResizeObserver",
  "formatBytes",
  "isObject",
  "isEmpty",
  "isArray",
  "isNumber",
  "debounce",
  "isString",
  "isUrl",
  "isEqual",
  "isEmail",
  "createFormData",
  "useECharts",
  "subBefore",
  "throttle",
  "isBoolean",
  "clone",
  "isNullOrUnDef",
  "isPhone",
  "getQueryMap",
  "intersection",
  "openLink",
  "subAfter",
  "copyTextToClipboard",
  "hasClass",
  "toggleClass",
  "darken",
  "lighten",
  "buildUUID",
  "downloadByData",
  "downloadByBase64",
  "getSvgInfo",
  "useWatermark",
  "nameHyphenate"
] as const;

describe("@farfarfun-ui/utils compatibility contract", () => {
  it("exports all required runtime symbols used by funfluid-web and @farfarfun-ui/table", () => {
    for (const sym of REQUIRED_EXPORTS) {
      expect(utils).toHaveProperty(sym);
      expect(typeof (utils as Record<string, unknown>)[sym]).toBe("function");
    }
  });

  it("handles core utilities accurately", () => {
    const src = { a: 1, nested: { b: [2, 3] } };
    const copy = utils.cloneDeep(src);
    expect(copy).toEqual(src);
    expect(copy).not.toBe(src);
    expect(copy.nested).not.toBe(src.nested);

    expect(utils.isAllEmpty("")).toBe(true);
    expect(utils.isAllEmpty([])).toBe(true);
    expect(utils.isAllEmpty(null)).toBe(true);
    expect(utils.isAllEmpty({ a: 1 })).toBe(false);

    expect(utils.formatBytes(1024)).toContain("1");
    expect(utils.nameHyphenate("pageSizeChange")).toBe("page-size-change");
    expect(utils.getKeyList([{ id: 1 }, { id: 2 }], "id")).toEqual([1, 2]);
  });
});

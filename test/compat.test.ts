import { describe, expect, it } from "vitest";
import * as utils from "../src/index";

const ALL_EXPECTED_EXPORTS = [
  "addClass",
  "addZero",
  "addition",
  "allowMouseEvent",
  "appendFieldByUniqueId",
  "arrayAllExist",
  "arrayAllExistDeep",
  "arrayAnyExist",
  "arrayAnyExistDeep",
  "average",
  "banMouseEvent",
  "bd09togcj02",
  "buildGUID",
  "buildHierarchyTree",
  "buildPrefixUUID",
  "buildUUID",
  "centsToDollars",
  "cleanObject",
  "clone",
  "cloneDeep",
  "convertImageToGray",
  "convertPath",
  "copyTextToClipboard",
  "createFormData",
  "createYear",
  "darken",
  "dataURLtoBlob",
  "dateFormat",
  "debounce",
  "deepEqual",
  "delObjectProperty",
  "delay",
  "deleteChildren",
  "deviceDetection",
  "divisionOperation",
  "dollarsToCents",
  "downloadByBase64",
  "downloadByData",
  "downloadByOnlineUrl",
  "downloadByUrl",
  "easeInOutQuad",
  "entries",
  "exceedMathMax",
  "extractFields",
  "extractPathList",
  "formDataHander",
  "formatBytes",
  "gcj02tobd09",
  "gcj02towgs84",
  "getBrowserInfo",
  "getClass",
  "getCurrentDate",
  "getCurrentWeek",
  "getDecimalPlaces",
  "getKeyList",
  "getLocation",
  "getNodeByUniqueId",
  "getPerformance",
  "getQueryMap",
  "getSvgInfo",
  "getTime",
  "handleTree",
  "hasCNChars",
  "hasClass",
  "hasOwnProp",
  "hexToRgb",
  "hideTextAtIndex",
  "intersection",
  "is",
  "isAllEmpty",
  "isAlphabets",
  "isArray",
  "isBase64",
  "isBoolean",
  "isBrowser",
  "isClient",
  "isDate",
  "isDef",
  "isElement",
  "isEmail",
  "isEmpty",
  "isEqual",
  "isEqualArray",
  "isEqualObject",
  "isExistSpace",
  "isFunction",
  "isHex",
  "isHtml",
  "isIncludeAllChildren",
  "isInvalidValue",
  "isJSON",
  "isLeapYear",
  "isLowerCase",
  "isNull",
  "isNullAndUnDef",
  "isNullOrUnDef",
  "isNumber",
  "isObject",
  "isPhone",
  "isPlainObject",
  "isPostCode",
  "isPromise",
  "isQQ",
  "isRegExp",
  "isRgb",
  "isRgba",
  "isServer",
  "isString",
  "isUnDef",
  "isUpperCase",
  "isUrl",
  "isWindow",
  "lighten",
  "mapsEqual",
  "max",
  "min",
  "monthDays",
  "multiplication",
  "nameCamelize",
  "nameHyphenate",
  "numberToChinese",
  "openLink",
  "out_of_china",
  "priceToThousands",
  "priceUppercase",
  "randomColor",
  "randomDivide",
  "randomGradient",
  "removeAllSpace",
  "removeBothSidesSpace",
  "removeClass",
  "removeLeftSpace",
  "removeRightSpace",
  "rgbToHex",
  "setsEqual",
  "shouldCleanKey",
  "shuffleArray",
  "splitNum",
  "storageLocal",
  "storageSession",
  "subAfter",
  "subBefore",
  "subBetween",
  "subBothSides",
  "subTextAddEllipsis",
  "subtraction",
  "sum",
  "swapOrder",
  "throttle",
  "toSet",
  "toggleClass",
  "urlToBase64",
  "useAttrs",
  "useCopyToClipboard",
  "useDark",
  "useDraggable",
  "useDynamicComponent",
  "useECharts",
  "useGlobal",
  "useLoader",
  "useResizeObserver",
  "useScrollTo",
  "useWatermark",
  "uuid",
  "wgs84togcj02",
  "withInstall",
  "withInstallFunction",
  "withNoopInstall"
] as const;

describe("@farfarfun-ui/utils full parity contract", () => {
  it("exports all 168 runtime symbols", () => {
    const missing = ALL_EXPECTED_EXPORTS.filter(k => !(k in utils));
    expect(missing).toEqual([]);
  });

  it("clones nested objects, Sets, and Maps accurately", () => {
    const src = {
      a: 1,
      nested: { b: [2, 3] },
      set: new Set(["x", "y"]),
      map: new Map([["k", { v: 1 }]])
    };
    const copy = utils.cloneDeep(src);
    expect(copy).toEqual(src);
    expect(copy).not.toBe(src);
    expect(copy.nested).not.toBe(src.nested);
    expect(copy.set).not.toBe(src.set);
    expect(copy.set.has("x")).toBe(true);
    expect(copy.map).not.toBe(src.map);
    expect(copy.map.get("k")).toEqual({ v: 1 });
    expect(copy.map.get("k")).not.toBe(src.map.get("k"));
  });

  it("handles string, validation, color, math, tree, and object helpers", () => {
    expect(utils.isAllEmpty("")).toBe(true);
    expect(utils.isAllEmpty([])).toBe(true);
    expect(utils.isAllEmpty(null)).toBe(true);
    expect(utils.isAllEmpty({ a: 1 })).toBe(false);

    expect(utils.nameHyphenate("pageSizeChange")).toBe("page-size-change");
    expect(utils.nameCamelize("page-size-change")).toBe("pageSizeChange");
    expect(utils.subBefore("a/b/c", "/")).toBe("a");
    expect(utils.subAfter("a/b/c", "/")).toBe("c");
    expect(utils.subBetween("hello[world]!", "[", "]")).toBe("world");

    expect(utils.formatBytes(1024)).toBe("1 KB");
    expect(utils.addition(0.1, 0.2)).toBe(0.3);
    expect(utils.priceToThousands(12345.678, { digit: 2 })).toBe("12,345.67");

    expect(utils.hexToRgb("#ffffff")).toEqual([255, 255, 255]);
    expect(utils.rgbToHex(0, 15, 255)).toBe("#000fff");
    expect(utils.darken("#ffffff", 0.5)).toBe("#7f7f7f");
    expect(utils.lighten("#000000", 0.5)).toBe("#7f7f7f");

    expect(utils.getKeyList([{ id: 1 }, { id: 2 }, { id: 1 }], "id")).toEqual([1, 2]);
    expect(utils.intersection([1, 2, 3], [2, 3, 4])).toEqual([2, 3]);
    expect(
      utils.cleanObject({ a: 1, b: "", c: null, d: { e: undefined, f: "ok" } })
    ).toEqual({ a: 1, d: { f: "ok" } });

    const tree = utils.handleTree([
      { id: 1, parentId: 0, name: "root" },
      { id: 2, parentId: 1, name: "child" }
    ]);
    expect(tree).toHaveLength(1);
    expect(tree[0].children).toHaveLength(1);
    expect(tree[0].children[0].id).toBe(2);

    expect(utils.isEmail("a@b.com")).toBe(true);
    expect(utils.isPhone("13800138000")).toBe(true);
    expect(utils.isUrl("https://example.com/a?x=1")).toBe(true);
    expect(utils.getQueryMap("https://example.com/a?x=1&y=2")).toEqual({
      x: "1",
      y: "2"
    });
    expect(utils.buildUUID()).toHaveLength(32);
    expect(utils.buildGUID()).toHaveLength(36);
  });

  it("parses SVG dimensions and body", () => {
    const info = utils.getSvgInfo(
      '<svg viewBox="0 0 24 24"><path d="M0 0h24v24H0z"/></svg>'
    );
    expect(info.width).toBe(24);
    expect(info.height).toBe(24);
    expect(info.body).toContain("path");
  });

  it("parses Content-Disposition filenames (RFC 5987 & quoted)", () => {
    expect(
      utils.parseContentDispositionFilename(
        "attachment; filename*=UTF-8''%E6%B5%8B%E8%AF%95.xlsx"
      )
    ).toBe("测试.xlsx");
    expect(
      utils.parseContentDispositionFilename('attachment; filename="report.csv"')
    ).toBe("report.csv");
    expect(utils.parseContentDispositionFilename(null)).toBeNull();
  });

  it("exports copyText and WebSocketClient", () => {
    expect(typeof utils.copyText).toBe("function");
    const client = new utils.WebSocketClient("wss://example.com/ws", {
      query: { token: "abc" },
      autoConnect: false
    });
    expect(client.url).toBe("wss://example.com/ws?token=abc");
    client.close();
  });
});

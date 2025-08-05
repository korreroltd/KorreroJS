/*
  KorreroColor
  - mode: "light" | "dark"
  - colors: {
    background: string
    text: string
    action: string
    actionText: string
  }
  - constructor(mode: "light" | "dark", colors: {
    background: string
    text: string
    action: string
    actionText: string
  })
  - setMode(mode: "light" | "dark"): void
  - getMode(): "light" | "dark"
 */

const _highlihtsColors = {
  red: "#e57373",
  green: "#81c784",
  blue: "#64b5f6",
  yellow: "#fff176",
  grey: "#bdbdbd",
  purple: "#ba68c8",
  orange: "#ffb74d",
  brown: "#a1887f",
  pink: "#f06292",
  lime: "#dce775",
  teal: "#4db6ac",
  cyan: "#4dd0e1",
  indigo: "#7986cb",
  black: "#000000",
  white: "#FFFFFF",
};
const _colors = {
  red: "#f44336",
  green: "#4caf50",
  blue: "#2196f3",
  yellow: "#ffeb3b",
  grey: "#9e9e9e",
  purple: "#9c27b0",
  orange: "#ff9800",
  brown: "#795548",
  pink: "#e91e63",
  lime: "#cddc39",
  teal: "#009688",
  cyan: "#00bcd4",
  indigo: "#3f51b5",
  black: "#000000",
  white: "#FFFFFF",
};
type ColorSchema = {
    background: string;
    background2: string;
    accentBackground: string;
    text: string;
    accent: string;
    accentHover: string;
    borderColor: string;
    colors: typeof _colors;
    highlight: typeof _highlihtsColors;
    overlay: string;
    shadow: string;
  };
  /*
rgb(32, 71, 106)
   */
const _colorsSchema: Record<"light" | "dark", ColorSchema> = {
  dark: {
    background: "#06192A",
    accentBackground: "#213348",
    background2: "#161d26",
    text: "#FFFFFF",
    accent: "#459BE6",
    accentHover: "#78B6ED",
    borderColor: "#ffffff20",
    overlay: "rgba(0, 0, 0, 0.3)",
    shadow: "rgba(0, 0, 0, 0.1)",
    colors: _colors,
    highlight: _highlihtsColors,
  },
  light: {
    background: "#f9f9f9",
    accentBackground: "#cadcf7",
    background2: "#ffffff",
    text: "#000000",
    accent: "#459BE6",
    accentHover: "#78B6ED",
    borderColor: "#ffffff20",
    overlay: "rgba(255, 255, 255, 0.3)",
    shadow: "rgba(0, 0, 0, 0.1)",
    colors: _colors,
    highlight: _highlihtsColors,
  },
};
export class KorreroColor {
  private mode: "light" | "dark" = "light";
  public colors: ColorSchema = _colorsSchema.light;
  private colorSchema: typeof _colorsSchema = _colorsSchema;
  public constructor(
    mode: "light" | "dark" = "light",
    colorSchema?: typeof _colorsSchema
  ) {
    this.mode = mode;
    if (colorSchema) {
      this.colorSchema = colorSchema;
    }
    this.colors = this.getColors();
  }
  public getMode(): "light" | "dark" {
    return this.mode;
  }
  public setMode(mode: "light" | "dark"): void {
    this.mode = mode;
    this.colors = this.getColors();
  }
  private getColors(): ColorSchema {
    return this.colorSchema[this.mode || "light"];
  }
}

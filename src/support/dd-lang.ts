import { IconInput } from "@site0/tijs";
import FLAG_AU from "../assets/flags/flag-au.svg?raw";
import FLAG_CN from "../assets/flags/flag-cn.svg?raw";
import FLAG_DE from "../assets/flags/flag-de.svg?raw";
import FLAG_FR from "../assets/flags/flag-fr.svg?raw";
import FLAG_HK from "../assets/flags/flag-hk.svg?raw";
import FLAG_IN from "../assets/flags/flag-in.svg?raw";
import FLAG_JP from "../assets/flags/flag-jp.svg?raw";
import FLAG_KR from "../assets/flags/flag-kr.svg?raw";
import FLAG_SA from "../assets/flags/flag-sa.svg?raw";
import FLAG_UK from "../assets/flags/flag-uk.svg?raw";
import FLAG_US from "../assets/flags/flag-us.svg?raw";

/** 语言图标：内联 SVG 国旗球（矢量、跟随字号缩放，避免位图放大发糊） */
function flagIcon(svg: string): IconInput {
  return { type: "svg", value: svg, link: false };
}

export const DD_LANG = [
  {
    icon: flagIcon(FLAG_CN),
    value: "zh-cn",
    text: "简体中文",
  },
  {
    icon: flagIcon(FLAG_HK),
    value: "zh-hk",
    text: "繁體中文",
  },
  {
    icon: flagIcon(FLAG_US),
    value: "en-us",
    text: "English (US)",
  },
  {
    icon: flagIcon(FLAG_AU),
    value: "en-au",
    text: "English (AU)",
  },
  {
    icon: flagIcon(FLAG_UK),
    value: "en-uk",
    text: "English",
  },
  {
    icon: flagIcon(FLAG_JP),
    value: "ja-jp",
    text: "日本語",
  },
  {
    icon: flagIcon(FLAG_KR),
    value: "ko-kr",
    text: "한국어",
  },
  {
    icon: flagIcon(FLAG_DE),
    value: "de-de",
    text: "Deutsch",
  },
  {
    icon: flagIcon(FLAG_FR),
    value: "fr-fr",
    text: "Français",
  },
  {
    icon: flagIcon(FLAG_IN),
    value: "hi-in",
    text: "हिन्दी",
  },
  {
    icon: flagIcon(FLAG_SA),
    value: "ar-sa",
    text: "العربية",
  },
];

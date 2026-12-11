import type { Locale } from "./types";

export const MESSAGES: Record<Locale, Record<string, string>> = {
  "zh-CN": { gameTitle: "云间小院", play: "开始游戏", courtyard: "小院", puzzle: "闯关", manage: "经营", album: "图鉴", friends: "好友" },
  en: { gameTitle: "Cloud Courtyard", play: "Play", courtyard: "Courtyard", puzzle: "Puzzles", manage: "Tea House", album: "Collection", friends: "Friends" },
  ar: { gameTitle: "حديقة السحاب", play: "ابدأ اللعب", courtyard: "الحديقة", puzzle: "الألغاز", manage: "المقهى", album: "المجموعة", friends: "الأصدقاء" },
  es: { gameTitle: "Patio entre Nubes", play: "Jugar", courtyard: "Patio", puzzle: "Retos", manage: "Casa de té", album: "Colección", friends: "Amigos" },
  ja: { gameTitle: "雲の中の小さな庭", play: "ゲーム開始", courtyard: "庭", puzzle: "パズル", manage: "茶屋", album: "図鑑", friends: "友だち" },
  ko: { gameTitle: "구름 정원", play: "게임 시작", courtyard: "정원", puzzle: "퍼즐", manage: "찻집", album: "도감", friends: "친구" }
};

export function translate(locale: Locale, key: string): string {
  return MESSAGES[locale]?.[key] ?? MESSAGES.en[key] ?? key;
}

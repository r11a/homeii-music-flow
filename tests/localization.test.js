import { describe, expect, it } from "vitest";

import {
  DICTIONARIES,
  LANGUAGE_OPTIONS,
  detectLanguage,
  isRtlLanguage,
  translate,
  translateText,
} from "../src/localization/index.js";

describe("localization", () => {
  it("translates by key with English fallback", () => {
    expect(translate("he", "ui.home")).toBe("בית");
    expect(translate("da", "ui.home")).toBe("Hjem");
    expect(translate("fr", "ui.home")).toBe("Accueil");
    expect(translate("it", "ui.now_playing")).toBe("In riproduzione");
    expect(translate("pt-BR", "ui.home")).toBe("In\u00edcio");
    expect(translate("zh-CN", "ui.home")).toBe("首页");
    expect(translate("de", "ui.home")).toBe("Startseite");
    expect(translate("nl", "ui.home")).toBe("Start");
    expect(translate("nl", "ui.now_playing")).toBe("Nu aan het afspelen");
    expect(translate("tr", "ui.home")).toBe("Ana sayfa");
    expect(translate("tr", "ui.now_playing")).toBe("Şimdi Çalıyor");
    expect(translate("he", "missing.key", {}, "Fallback")).toBe("Fallback");
  });

  it("translates legacy English text through the catalog", () => {
    expect(translateText("he", "Now Playing")).toBe("מתנגן עכשיו");
    expect(translateText("zh-CN", "Now Playing")).toBe("正在播放");
    expect(translateText("en", "Now Playing")).toBe("Now Playing");
    expect(translateText("he", "Not in catalog", {}, "Not in catalog")).toBe("Not in catalog");
  });

  it("translates player commands and reuses existing ellipsis variants", () => {
    expect(translateText("tr-TR", "Add to playlist")).toBe("Çalma listesine ekle");
    expect(translateText("tr", "Turkish music")).toBe("Türk müziği");
    expect(translateText("tr", "Playback")).toBe("Çalma");
    expect(translateText("tr", "Players & groups")).toBe("Oynatıcılar ve gruplar");
    expect(translateText("tr", "Smart listening")).toBe("Akıllı dinleme");
    expect(translateText("tr", "Save to library")).toBe("Kütüphaneye kaydet");
    expect(translateText("tr", "Loading players…")).toBe(translateText("tr", "Loading players..."));
    expect(translateText("tr", "Loading…")).toBe("Yükleniyor...");
    expect(translateText("de", "Playback")).toBe("Wiedergabe");
    expect(translateText("he", "Playback", {}, "העדפות ניגון")).toBe("העדפות ניגון");
    expect(translateText("he", "Playback")).toBe("ניגון");
    expect(translateText("he", "ltr")).toBe("rtl");
    expect(translateText("tr", "ltr")).toBe("ltr");
  });

  it("keeps Turkish text present and preserves substitution tokens", () => {
    for (const [key, value] of Object.entries(DICTIONARIES.en)) {
      const translated = DICTIONARIES.tr[key];
      expect(translated.trim(), key).not.toBe("");
      expect((translated.match(/\{\w+\}/g) || []).sort(), key).toEqual((value.match(/\{\w+\}/g) || []).sort());
    }
  });

  it("detects configured languages and falls back to English", () => {
    expect(detectLanguage({ configLanguage: "es" })).toBe("es");
    expect(detectLanguage({ configLanguage: "fr" })).toBe("fr");
    expect(detectLanguage({ configLanguage: "he" })).toBe("he");
    expect(detectLanguage({ configLanguage: "it-IT" })).toBe("it");
    expect(detectLanguage({ configLanguage: "lt" })).toBe("lt");
    expect(detectLanguage({ configLanguage: "zh-CN" })).toBe("zh");
    expect(detectLanguage({ configLanguage: "de" })).toBe("de");
    expect(detectLanguage({ configLanguage: "de-AT" })).toBe("de");
    expect(detectLanguage({ configLanguage: "pt-BR" })).toBe("pt");
    expect(detectLanguage({ configLanguage: "auto", hass: { locale: { language: "pt-BR" } } })).toBe("pt");
    expect(detectLanguage({ configLanguage: "nl" })).toBe("nl");
    expect(detectLanguage({ configLanguage: "auto", hass: { locale: { language: "nl-NL" } } })).toBe("nl");
    expect(detectLanguage({ configLanguage: "tr" })).toBe("tr");
    expect(detectLanguage({ configLanguage: "auto", hass: { locale: { language: "tr-TR" } } })).toBe("tr");
    expect(detectLanguage({ configLanguage: "sv" })).toBe("en");
    expect(detectLanguage({ configLanguage: "auto", hass: { locale: { language: "de-DE" } } })).toBe("de");
    expect(detectLanguage({ configLanguage: "auto", hass: { locale: { language: "he-IL" } } })).toBe("he");
  });

  it("offers community languages in the language picker options", () => {
    expect(LANGUAGE_OPTIONS).toContainEqual({value:"de",label:"Deutsch"});
    expect(LANGUAGE_OPTIONS).toContainEqual({
      value: "da",
      label: "Dansk",
    });
    expect(LANGUAGE_OPTIONS).toContainEqual({
      value: "es",
      label: "Español",
    });
    expect(LANGUAGE_OPTIONS).toContainEqual({
      value: "fr",
      label: "Français",
    });
    expect(LANGUAGE_OPTIONS).toContainEqual({
      value: "it-IT",
      label: "Italiano",
    });
    expect(LANGUAGE_OPTIONS).toContainEqual({
      value: "lt",
      label: "Lithuanian / Lietuvių",
    });
    expect(LANGUAGE_OPTIONS).toContainEqual({
      value: "nl",
      label: "Nederlands",
    });
    expect(LANGUAGE_OPTIONS).toContainEqual({
      value: "pt-BR",
      label: "Português (Brasil)",
    });
    expect(LANGUAGE_OPTIONS).toContainEqual({
      value: "tr",
      label: "Türkçe",
    });
    expect(LANGUAGE_OPTIONS).toContainEqual({
      value: "zh-CN",
      label: "简体中文 / Simplified Chinese",
    });
  });

  it("marks Hebrew as RTL", () => {
    expect(isRtlLanguage("he")).toBe(true);
    expect(isRtlLanguage("en")).toBe(false);
    expect(isRtlLanguage("fr")).toBe(false);
    expect(isRtlLanguage("it")).toBe(false);
  });

  it("keeps localized dictionaries aligned with English keys", () => {
    const englishKeys = Object.keys(DICTIONARIES.en).sort();
    for (const [language, dictionary] of Object.entries(DICTIONARIES)) {
      expect(Object.keys(dictionary).sort(), language).toEqual(englishKeys);
    }
  });
  it("preserves every German interpolation placeholder", () => {
    for (const [key,value] of Object.entries(DICTIONARIES.en)) {
      expect((DICTIONARIES.de[key].match(/\{\w+\}/g) || []).sort(),key).toEqual((value.match(/\{\w+\}/g) || []).sort());
    }
  });
  it("preserves every Brazilian Portuguese interpolation placeholder", () => {
    for (const [key,value] of Object.entries(DICTIONARIES.en)) {
      expect((DICTIONARIES.pt[key].match(/\{\w+\}/g) || []).sort(),key).toEqual((value.match(/\{\w+\}/g) || []).sort());
    }
  });
  it("preserves every Dutch interpolation placeholder", () => {
    for (const [key,value] of Object.entries(DICTIONARIES.en)) {
      expect((DICTIONARIES.nl[key].match(/\{\w+\}/g) || []).sort(),key).toEqual((value.match(/\{\w+\}/g) || []).sort());
    }
  });
});

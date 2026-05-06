"use client";

import { useT } from "@/lib/i18n/I18nProvider";
import { LANG_LABEL, type Lang } from "@/lib/i18n/dictionary";
import { Languages } from "lucide-react";

const LANGS: Lang[] = ["en", "ur"];

export default function LanguageToggle() {
  const { lang, setLang, t } = useT();

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2 text-[#2D4356]">
        <Languages size={20} className="text-[#D9536C]" />
        <h2 className="text-lg font-bold">{t("parent.settings.language")}</h2>
      </div>
      <p className="text-sm text-[#707070]">{t("parent.settings.language_blurb")}</p>
      <div
        role="radiogroup"
        aria-label={t("parent.settings.language")}
        className="inline-flex gap-2 bg-[#F5F5F5] p-1 rounded-2xl w-fit"
      >
        {LANGS.map((l) => {
          const active = lang === l;
          return (
            <button
              key={l}
              role="radio"
              aria-checked={active}
              onClick={() => setLang(l)}
              className={`px-5 py-2.5 rounded-xl font-black text-sm transition-all min-h-[44px] ${
                active
                  ? "bg-[#D9536C] text-white shadow-sm"
                  : "text-[#707070] hover:text-[#2D4356]"
              }`}
            >
              {LANG_LABEL[l]}
            </button>
          );
        })}
      </div>
    </div>
  );
}

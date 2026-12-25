"use client";

import { useState } from "react";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { MonitorIcon, MoonIcon, SunIcon } from "@/components/ui/icons";
import { applyTheme, readCurrentTheme, THEMES, type Theme } from "@/lib/theme";

const ICONS = { system: MonitorIcon, light: SunIcon, dark: MoonIcon };

type ThemePickerProps = { label: string; optionLabels: Record<Theme, string> };

/** Reads the theme from the page on first render, so it must not be part of the server-rendered HTML. */
export function ThemePicker({ label, optionLabels }: ThemePickerProps) {
  const [theme, setTheme] = useState(readCurrentTheme);

  function changeTheme(next: Theme) {
    setTheme(next);
    applyTheme(next);
  }

  return (
    <SegmentedControl
      label={label}
      value={theme}
      onChange={changeTheme}
      className="w-full pointer-coarse:h-12.5"
      options={THEMES.map((value) => {
        const Icon = ICONS[value];
        return {
          value,
          label: (
            <>
              <Icon width="14" height="14" />
              {optionLabels[value]}
            </>
          ),
        };
      })}
    />
  );
}

"use client";

import {
  DaylightTheme,
  EclipseTheme,
  MidnightTheme,
  SunriseTheme,
} from "@/app/[tenant]/constants/SVGApplications";
import { useAppearanceStore } from "@/lib/store/appearance";
import React from "react";
import { Button, Input } from "react-aria-components";

const Appearance = () => {
  const { setTheme, accentColor, setAccentColor } = useAppearanceStore();

  const getWidthOfIcon = () => {
    if (window.innerWidth > 1500) {
      return "11vw";
    }
    return "16vw";
  };

  const Theme = [
    { displayParam: "Daylight", icon: <DaylightTheme width={getWidthOfIcon()} />, code: "daylight" },
    { displayParam: "Midnight", icon: <MidnightTheme width={getWidthOfIcon()} />, code: "midnight" },
    { displayParam: "Sunrise", icon: <SunriseTheme width={getWidthOfIcon()} />, code: "sunrise" },
    { displayParam: "Eclipse", icon: <EclipseTheme width={getWidthOfIcon()} />, code: "eclipse" },
  ];

  const colors = [
    "#0736C4",
    "#00BFFF",
    "#FFC723",
    "#2AE38F",
    "#F44336",
    "#EC407A",
    "#FF5722",
  ];

  return (
    <div className="flex flex-col gap-[2.4vh] h-[93.3vh] px-[1vw] py-[1.8vh]">

      {/* HEADER */}
      <div className="flex flex-col gap-[1.6vh]">
        <h1 className="text-torus-lg font-semibold text-torus-text">
          Appearance
        </h1>

        <hr className="w-[79vw] border border-torus-text-opacity-15" />
      </div>

      {/* SETTINGS */}
      <div className="flex flex-col gap-[2.5vh]">

        {/* LANGUAGE */}
        <div className="flex items-center">
          <div className="flex flex-col w-[20vw] gap-[0.6vh]">
            <h1 className="text-torus-md font-semibold text-torus-text">
              Language
            </h1>
            <p className="text-torus-sm text-torus-text-opacity-50">
              Select the language of the application.
            </p>
          </div>

          <span className="bg-torus-bg-card text-torus-md text-torus-text w-[15vw] px-[1vw] py-[1vh] rounded-[0.6vw]">
            English
          </span>
        </div>

        <hr className="w-[79vw] border border-torus-text-opacity-15" />

        {/* INTERFACE THEME */}
        <div className="flex flex-col gap-[2.4vh]">

          <div className="flex flex-col gap-[0.6vh]">
            <h1 className="text-torus-md font-semibold text-torus-text">
              Interface Theme
            </h1>
            <p className="text-torus-sm text-torus-text-opacity-50">
              Select the theme of the application.
            </p>
          </div>

          <div className="flex gap-[1.2vw]">
            {Theme.map((val) => (
              <div
                key={val.displayParam}
                className="flex flex-col gap-[1.5vh] items-center"
              >
                <Button
                  onPress={() => setTheme(val.code)}
                  className="transition-all duration-200 hover:scale-[1.04]"
                >
                  {val.icon}
                </Button>

                <span className="text-torus-sm font-medium text-torus-text">
                  {val.displayParam}
                </span>
              </div>
            ))}
          </div>

        </div>

        <hr className="w-[79vw] border border-torus-text-opacity-15" />

        {/* ACCENT COLOR */}
        <div className="flex">

          <div className="flex flex-col gap-[0.6vh] w-[20vw]">
            <h1 className="text-torus-md font-semibold text-torus-text">
              Accent Colors
            </h1>
            <p className="text-torus-sm text-torus-text-opacity-50">
              Select or customize your application accent color.
            </p>
          </div>

          <div className="flex flex-col gap-[1.8vh]">

            {/* PRESET COLORS */}
            <div className="flex gap-[0.6vw]">
              {colors.map((col) => (
                <span
                  key={col}
                  style={{ backgroundColor: col }}
                  onClick={() => setAccentColor(col)}
                  className="cursor-pointer w-[1.6vw] h-[1.6vw] rounded-full hover:scale-110 transition-all"
                />
              ))}
            </div>

            {/* CUSTOM COLOR */}
            <div className="flex gap-[0.6vw] items-center">

              <h2 className="text-torus-sm font-medium text-torus-text">
                Custom Color
              </h2>

              <Input
                className="outline-none bg-torus-bg-card text-torus-sm text-torus-text w-[6vw] rounded-[0.4vw] px-[0.6vw] py-[0.6vh]"
                value={accentColor}
                disabled
              />

              <div
                onClick={() =>
                  document.getElementById("client-colorPicker")?.click()
                }
                className="flex items-center justify-center w-[2.4vw] h-[2.4vw]"
              >
                <div
                  className="border-[0.15vw] rounded-full flex items-center justify-center w-[2.4vw] h-[2.4vw]"
                  style={{ borderColor: accentColor }}
                >
                  <div
                    className="w-[1.6vw] h-[1.6vw] rounded-full"
                    style={{ backgroundColor: accentColor }}
                  />
                </div>
              </div>

              <input
                type="color"
                id="client-colorPicker"
                defaultValue={accentColor}
                onChange={(e) => setAccentColor(e.target.value)}
                className="invisible"
              />

            </div>

          </div>
        </div>

        <hr className="w-[79vw] border border-torus-text-opacity-15" />

        {/* FONT SIZE */}
        <div className="flex items-center">

          <div className="flex flex-col w-[20vw] gap-[0.6vh]">
            <h1 className="text-torus-md font-semibold text-torus-text">
              Font Size
            </h1>
            <p className="text-torus-sm text-torus-text-opacity-50">
              Select the font size of the application.
            </p>
          </div>

          <span className="bg-torus-bg-card text-torus-md text-torus-text w-[15vw] px-[1vw] py-[1vh] rounded-[0.6vw]">
            Normal
          </span>

        </div>

      </div>
    </div>
  );
};

export default Appearance;
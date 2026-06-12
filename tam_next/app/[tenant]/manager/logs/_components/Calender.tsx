import { useState } from "react";
import {
  GreaterthanArrow,
  LessthenArrow,
} from "@/app/[tenant]/constants/SVGApplications";
import { useAppearanceStore } from "@/lib/store/appearance";
import {
  getTextColorForBackground,
  hexWithOpacity,
} from "@/lib/utils/utility";

const CalenderPage = ({
  close,
  actualrange,
  setActualRange,
}: {
  close: () => void;
  actualrange: { start: string | null; end: string | null };
  setActualRange: (val: { start: string | null; end: string | null }) => void;
}) => {
  const { accentColor, fontSize, theme } = useAppearanceStore();
  const [currentDate, setCurrentDate] = useState(new Date());

  const daysInMonth = (month: number, year: number) =>
    new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (month: number, year: number) =>
    new Date(year, month, 1).getDay();

  const week = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  const handleDateClick = (day: number, month: number) => {
    const year = currentDate.getFullYear();
    const selectedDate = new Date(year, month, day);

    const formatLocalDate = (date: Date) => {
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, "0");
      const d = String(date.getDate()).padStart(2, "0");
      return `${y}-${m}-${d}`;
    };

    const localDateStr = formatLocalDate(selectedDate);

    if (selectedDate > new Date()) return;

    if (!actualrange.start || (actualrange.start && actualrange.end)) {
      setActualRange({ start: localDateStr, end: null });
    } else {
      const [startYear, startMonth, startDay] = actualrange.start
        .split("-")
        .map(Number);
      const startDate = new Date(startYear, startMonth - 1, startDay);

      if (selectedDate < startDate) {
        setActualRange({
          start: localDateStr,
          end: actualrange.start,
        });
      } else {
        setActualRange({
          start: actualrange.start,
          end: localDateStr,
        });
      }
    }
  };

  const handleSaveDateRange = () => {
    if (actualrange.start && !actualrange.end) {
      setActualRange({
        start: actualrange.start,
        end: actualrange.start,
      });
    } else {
      setActualRange(actualrange);
    }
    close();
  };

  const renderDays = (month: number) => {
    const year = currentDate.getFullYear();
    const firstDay = firstDayOfMonth(month, year);
    const totalDays = daysInMonth(month, year);

    const daysArray = [];

    for (let i = 0; i < firstDay; i++) {
      daysArray.push(<div key={`empty-${month}-${i}`}></div>);
    }

    for (let day = 1; day <= totalDays; day++) {
      const today = new Date();
      const current = new Date(year, month, day);
      const isFutureDate = current > today;

      let bgColor: string | undefined = undefined;
      let textColor = isFutureDate ? theme["textOpacity/50"] : theme["text"];

      if (actualrange.start && actualrange.end) {
        const start = new Date(actualrange.start);
        const end = new Date(actualrange.end);

        if (start.getDate() === day && start.getMonth() === month) {
          bgColor = accentColor;
          textColor = getTextColorForBackground(accentColor);
        } else if (end.getDate() === day && end.getMonth() === month) {
          bgColor = accentColor;
          textColor = getTextColorForBackground(accentColor);
        } else if (current > start && current < end) {
          bgColor = hexWithOpacity(accentColor, 0.5);
          textColor = getTextColorForBackground(
            hexWithOpacity(accentColor, 0.5)
          );
        }
      } else if (actualrange.start) {
        const start = new Date(actualrange.start);
        if (start.getDate() === day && start.getMonth() === month) {
          bgColor = accentColor;
          textColor = getTextColorForBackground(accentColor);
        }
      }

      daysArray.push(
        <div
          key={`day-${month}-${day}`}
          style={{
            fontSize: `${fontSize * 0.83}vw`,
            color: textColor,
            backgroundColor: bgColor,
          }}
          className={`leading-[2.22vh] rounded-lg px-[0.29vw] py-[0.62vh] ${
            isFutureDate ? "cursor-default" : "cursor-pointer hover:bg-gray-300"
          }`}
          onClick={() => !isFutureDate && handleDateClick(day, month)}
        >
          {day}
        </div>
      );
    }

    return daysArray;
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() - 1)));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() + 1)));
  };

  const shiftMonths = (months: number) => {
    setCurrentDate(
      new Date(currentDate.setMonth(currentDate.getMonth() - months))
    );
  };

  const getMonthYearString = (offset: number) => {
    const date = new Date(currentDate);
    date.setMonth(currentDate.getMonth() + offset);
    return `${date.toLocaleString("default", { month: "long" })} ${date.getFullYear()}`;
  };

  return (
    <div
      style={{ backgroundColor: theme["bgCard"] }}
      className="w-full max-w-3xl shadow-lg rounded-lg"
    >
      <div className="flex justify-between items-center mb-[0.62vh] px-[1.17vw] py-[2.49vh]">
        <button onClick={handlePrevMonth}>
          <LessthenArrow />
        </button>
        <div className="flex gap-[9.37vw]">
          <span
            style={{
              color: theme["text"],
              fontSize: `${fontSize * 0.83}vw`,
            }}
            className="leading-[2.02vh] font-semibold"
          >
            {getMonthYearString(0)}
          </span>
          <span
            style={{
              color: theme["text"],
              fontSize: `${fontSize * 0.83}vw`,
            }}
            className="leading-[2.02vh] font-semibold"
          >
            {getMonthYearString(1)}
          </span>
        </div>
        <button onClick={handleNextMonth}>
          <GreaterthanArrow />
        </button>
      </div>

      <div className="flex justify-around mb-[2.49vh]">
        <button
          style={{
            color: theme["textOpacity/50"],
            backgroundColor: theme["bg"],
            fontSize: `${fontSize * 0.78}vw`,
          }}
          onClick={() => shiftMonths(3)}
          className="leading-[1.82vh] px-[0.58vw] py-[0.62vh]"
        >
          3 months ago
        </button>
        <button
          style={{
            color: theme["textOpacity/50"],
            backgroundColor: theme["bg"],
            fontSize: `${fontSize * 0.78}vw`,
          }}
          onClick={() => shiftMonths(6)}
          className="leading-[1.82vh] px-[0.58vw] py-[0.62vh]"
        >
          6 months ago
        </button>
        <button
          style={{
            color: theme["textOpacity/50"],
            backgroundColor: theme["bg"],
            fontSize: `${fontSize * 0.78}vw`,
          }}
          onClick={() => shiftMonths(12)}
          className="leading-[1.82vh] px-[0.58vw] py-[0.62vh]"
        >
          1 year ago
        </button>
      </div>

      <hr
        style={{ borderColor: theme["border"] }}
        className="w-[90%] ml-[1.46vw]"
      />

      <div className="flex gap-[1.75vw] px-[1.17vw] py-[2.49vh]">
        <div className="w-1/2">
          <div className="grid grid-cols-7 gap-[1.24vh] text-center font-semibold">
            {week.map((ele, index) => (
              <div
                key={index}
                style={{
                  color: theme["text"],
                  fontSize: `${fontSize * 0.78}vw`,
                }}
                className="leading-[1.90vh] font-[300]"
              >
                {ele}
              </div>
            ))}
          </div>
          <div
            style={{ color: theme["text"] }}
            className="grid grid-cols-7 gap-[1.24vh] mt-[1.24vh]"
          >
            {renderDays(currentDate.getMonth())}
          </div>
        </div>

        <div className="w-1/2">
          <div className="grid grid-cols-7 gap-[1.24vh] text-center font-semibold">
            {week.map((ele, index) => (
              <div
                key={index}
                style={{
                  color: theme["text"],
                  fontSize: `${fontSize * 0.78}vw`,
                }}
                className="leading-[1.90vh] font-[300]"
              >
                {ele}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-[1.24vh] mt-[1.24vh]">
            {renderDays(currentDate.getMonth() + 1)}
          </div>
        </div>
      </div>
      <hr style={{ borderColor: theme["border"] }} className="w-full" />

      <div className="flex gap-[0.58vw] justify-end py-[1.87vh] pr-[0.29vw]">
        <button
          style={{
            color: theme["text"],
            fontSize: `${fontSize * 0.78}vw`,
            backgroundColor: theme["bg"],
          }}
          onClick={close}
          className="leading-[1.82vh] px-[1.17vw] py-[1.24vh] rounded-lg"
        >
          Cancel
        </button>
        <button
          onClick={handleSaveDateRange}
          style={{
            backgroundColor: accentColor,
            fontSize: `${fontSize * 0.78}vw`,
            color: `${getTextColorForBackground(accentColor)}`,
          }}
          className="leading-[1.82vh] px-[1.46vw] py-[1.24vh] rounded-lg"
        >
          Save
        </button>
      </div>
    </div>
  );
};

export default CalenderPage;

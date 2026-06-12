import React, { useState, useEffect } from "react";
import { useNavBarStyleContext } from ".";
import { useAppearanceStore } from "@/lib/store/appearance";
import { DeleteIcon, SixDotsSvg } from "@/app/[tenant]/constants/SVGApplications";

const NavBarStyleVertical = () => {
  const { fontSize } = useAppearanceStore();
  const defaultHeight = {
    logo: 1,
    "menu items": 5,
    "opr matrix": 3,
    profile: 1,
  };

  const { activeItems, setActiveItems, deletedItems, setDeletedItems } =
    useNavBarStyleContext();

  const [draggedItem, setDraggedItem] = useState<number | null>(null);
  const [dragSource, setDragSource] = useState<string | null>(null);
  const [dropTargetIndex, setDropTargetIndex] = useState<number | null>(null);
  const [resizingItem, setResizingItem] = useState<{
    index: number;
    edge: "top" | "bottom";
    startY: number;
    originalStart: number;
    originalEnd: number;
  } | null>(null);

  const getHeight = (item: any) => {
    if (!item?.gridRow) return 1;
    const [start, end] = item.gridRow.split("/").map(Number);
    return end - start;
  };

  const getRowBounds = (item: any) => {
    if (!item?.gridRow) return { start: 1, end: 2 };
    const [start, end] = item.gridRow.split("/").map(Number);
    return { start, end };
  };

  const hasOverlap = (start: number, end: number, excludeIndex?: number) => {
    return activeItems
      .map((item, originalIndex) => ({ item, originalIndex }))
      .filter(({ item }) => !item.name.includes("logo") && item.gridRow)
      .some(({ item, originalIndex }) => {
        if (excludeIndex !== undefined && originalIndex === excludeIndex) return false;
        if (!item.gridRow) return false;

        const [itemStart, itemEnd] = item.gridRow.split("/").map(Number);
        return !(end <= itemStart || start >= itemEnd);
      });

  };

  const findNearestAvailablePosition = (
    startIndex: number,
    height: number,
    excludeIndex?: number
  ) => {
    let start = startIndex;
    let end = start + height;

    if (end <= 13 && !hasOverlap(start, end, excludeIndex)) {
      return { start, end };
    }

    for (let i = startIndex; i <= 13 - height; i++) {
      if (!hasOverlap(i, i + height, excludeIndex)) {
        return { start: i, end: i + height };
      }
    }

    for (let i = startIndex - 1; i >= 1; i--) {
      if (!hasOverlap(i, i + height, excludeIndex)) {
        return { start: i, end: i + height };
      }
    }

    return null;
  };

  const getDropPreview = () => {
    if (dropTargetIndex === null || draggedItem === null) return null;

    let itemHeight = 1;
    if (dragSource === "deleted") {
      const item = deletedItems[draggedItem];
      if (item) {
        itemHeight = defaultHeight[item.name as keyof typeof defaultHeight] ?? 1;
      }
    } else if (dragSource === "active") {
      const item = activeItems[draggedItem];
      if (item) {
        itemHeight = getHeight(item);
      }
    }

    const position = findNearestAvailablePosition(
      dropTargetIndex + 1, 
      itemHeight,
      dragSource === "active" ? draggedItem : undefined
    );

    return position;
  };

  const dropPreview = getDropPreview();

  const handleDragStart = (e: any, index: number, source: string) => {
    if (resizingItem) return;
    setDraggedItem(index);
    setDragSource(source);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/html", "");
  };

  const handleDragEnd = () => {
    setDraggedItem(null);
    setDragSource(null);
    setDropTargetIndex(null);
  };

  const handleDropToGrid = (startIndexOfGrid: number) => {
    if (draggedItem === null || dragSource !== "deleted") return;

    const itemToRestore = deletedItems[draggedItem];
    if (!itemToRestore) return;

    const defaultHeightOfItemToRestore =
      defaultHeight[itemToRestore?.name as keyof typeof defaultHeight] ?? 1;

    const position = findNearestAvailablePosition(
      startIndexOfGrid,
      defaultHeightOfItemToRestore
    );

    if (position) {
      const newDeletedItems = deletedItems.filter(
        (_: any, i: number) => i !== draggedItem
      );
      const newActiveItems = [...activeItems];

      itemToRestore["gridRow"] = `${position.start}/${position.end}`;
      delete itemToRestore["gridColumn"];
      newActiveItems.push(itemToRestore);

      setActiveItems(newActiveItems);
      setDeletedItems(newDeletedItems);
    } else {
      alert("No space available to place this item");
    }

    setDraggedItem(null);
    setDragSource(null);
    setDropTargetIndex(null);
  };

  const findItemAtPosition = (gridPosition: number, excludeIndex?: number) => {
    return activeItems
      .map((item: any, index: number) => ({ item, index }))
      .filter(({ item }) => !item.name.includes("logo") && item.gridRow)
      .find(({ item, index }) => {
        if (excludeIndex !== undefined && index === excludeIndex) return false;
        const { start, end } = getRowBounds(item);
        return gridPosition >= start && gridPosition < end;
      });
  };

  const handleReshuffleInGrid = (startIndexOfGrid: number) => {
    if (draggedItem === null || dragSource !== "active") return;

    const itemToMove = activeItems[draggedItem];
    if (!itemToMove) return;

    const itemHeight = getHeight(itemToMove);
    const originalPosition = getRowBounds(itemToMove);

  
    const itemAtTarget = findItemAtPosition(startIndexOfGrid, draggedItem);

    const newActiveItems = [...activeItems];

    if (itemAtTarget) {
      // Swap: Move the target item to where the dragged item was
      const targetItemHeight = getHeight(itemAtTarget.item);

      // Calculate new position for dragged item
      const targetBounds = getRowBounds(itemAtTarget.item);

      // Place dragged item at target's position
      newActiveItems[draggedItem] = {
        ...itemToMove,
        gridRow: `${targetBounds.start}/${targetBounds.start + itemHeight}`,
      };

      // Place target item at dragged item's original position
      newActiveItems[itemAtTarget.index] = {
        ...itemAtTarget.item,
        gridRow: `${originalPosition.start}/${originalPosition.start + targetItemHeight}`,
      };

      setActiveItems(newActiveItems);
    } else {
      // No item at target - find nearest available position
      const position = findNearestAvailablePosition(
        startIndexOfGrid,
        itemHeight,
        draggedItem
      );

      if (position) {
        newActiveItems[draggedItem] = {
          ...itemToMove,
          gridRow: `${position.start}/${position.end}`,
        };
        setActiveItems(newActiveItems);
      }
    }

    setDraggedItem(null);
    setDragSource(null);
    setDropTargetIndex(null);
  };

  const handleDeleteItems = (itemName: string) => {
    const itemToDelete = activeItems.find(
      (item: any) => item.name === itemName
    );
    if (!itemToDelete) return;

    setDeletedItems((prev: any) => {
      const existingItem = prev.find((item: any) => item.name === itemName);
      if (!existingItem) {
        return [...prev, itemToDelete];
      }
      return prev;
    });
    setActiveItems((prev: any) =>
      prev.filter((item: any) => item.name !== itemName)
    );
  };

  // Resize handlers
  const handleResizeStart = (
    e: React.MouseEvent,
    index: number,
    edge: "top" | "bottom"
  ) => {
    e.preventDefault();
    e.stopPropagation();

    const item = activeItems[index];
    if (!item?.gridRow) return;

    const { start, end } = getRowBounds(item);

    setResizingItem({
      index,
      edge,
      startY: e.clientY,
      originalStart: start,
      originalEnd: end,
    });
  };

  useEffect(() => {
    // filter logo and app logo in active menu items if vertical nav bar selected
    // also convert gridColumn to gridRow for vertical layout
    const hasLogoItems = activeItems.some((item) => item.name.includes("logo"));
    const needsGridRowConversion = activeItems.some(
      (item) => !item.name.includes("logo") && !item.gridRow && item.gridColumn
    );

    if (hasLogoItems || needsGridRowConversion) {
      let newActiveItems = [];
      let newDeletedItems = [...deletedItems];
      let currentRow = 1;

      for (const item of activeItems) {
        if (item.name.includes("logo")) {
          if (!newDeletedItems.some((d) => d.name === item.name)) {
            newDeletedItems.push(item);
          }
        } else {
          // Convert gridColumn to gridRow if needed
          let itemWithGridRow = { ...item };
          if (!item.gridRow && item.gridColumn) {
            const itemHeight = defaultHeight[item.name as keyof typeof defaultHeight] ?? 1;
            itemWithGridRow.gridRow = `${currentRow}/${currentRow + itemHeight}`;
            currentRow += itemHeight;
            delete itemWithGridRow.gridColumn;
          }
          newActiveItems.push(itemWithGridRow);
        }
      }
      setActiveItems(newActiveItems);
      setDeletedItems(newDeletedItems);
    }
  }, []);

  useEffect(() => {
    if (!resizingItem) return;

    const handleMouseMove = (e: MouseEvent) => {
      const { index, edge, startY, originalStart, originalEnd } = resizingItem;
      const item = activeItems[index];
      if (!item) return;

      const deltaY = e.clientY - startY;
      const gridElement = document.querySelector(
        ".resize-grid-container-vertical"
      );
      if (!gridElement) return;

      const gridHeight = gridElement.clientHeight;
      const rowHeight = gridHeight / 12;
      const rowChange = Math.round(deltaY / rowHeight);

      let newStart = originalStart;
      let newEnd = originalEnd;

      if (edge === "bottom") {
        newEnd = originalEnd + rowChange;
        newEnd = Math.max(originalStart + 1, Math.min(13, newEnd));
      } else if (edge === "top") {
        newStart = originalStart + rowChange;
        newStart = Math.max(1, Math.min(originalEnd - 1, newStart));
      }

      if (
        newStart >= 1 &&
        newEnd <= 13 &&
        !hasOverlap(newStart, newEnd, index)
      ) {
        const newActiveItems = [...activeItems];
        newActiveItems[index] = {
          ...item,
          gridRow: `${newStart}/${newEnd}`,
        };
        setActiveItems(newActiveItems);
      }
    };

    const handleMouseUp = () => {
      setResizingItem(null);
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [resizingItem, activeItems]);

  const hexToRgba = (hex: string, alpha: number) => {
    const r = parseInt(hex?.slice(1, 3), 16);
    const g = parseInt(hex?.slice(3, 5), 16);
    const b = parseInt(hex?.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  return (
    <div className="flex flex-col gap-[1vh] w-[40vw] px-[1vw] py-[1vh]">
      <div className="flex flex-col gap-[.1vh] items-start">
        <h1
          style={{ fontSize: `${fontSize * 0.85}vw` }}
          className="text-torus-text"
        >
          Menu Bar
        </h1>
        <span
          style={{ fontSize: `${fontSize * 0.7}vw` }}
          className="text-torus-text-opacity-35"
        >
          Rearrange the menu bar to your liking using drag and drop. Resize
          vertically by dragging edges.
        </span>
      </div>

      <div className="flex gap-[1vw] h-[62vh] ">
        {/* Active Items Grid */}
        <div className="bg-torus-bg-card w-[20vw] py-[1vh] rounded-lg shadow-sm border border-torus-border">
          <div className="px-[.5vw] h-[100%] ">
            <div className="relative h-[100%] border-gray-300 rounded-lg">
              <div className="grid grid-rows-12 gap-1 h-[100%] resize-grid-container-vertical">
                {[...Array(12)].map((_, i) => (
                  <div
                    key={i}
                    className="border-2 border-dashed rounded border-gray-200"
                    onDragOver={(e) => {
                      e.preventDefault();
                    }}
                    onDragEnter={(e) => {
                      e.preventDefault();
                      if (draggedItem !== null) {
                        setDropTargetIndex(i);
                      }
                    }}
                    onDragLeave={(e) => {
                      e.preventDefault();
                      if (dropTargetIndex === i) {
                        setDropTargetIndex(null);
                      }
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (dragSource === "deleted" && draggedItem !== null) {
                        handleDropToGrid(i + 1);
                      } else if (
                        dragSource === "active" &&
                        draggedItem !== null
                      ) {
                        handleReshuffleInGrid(i + 1);
                      }
                    }}
                  />
                ))}
              </div>

              {/* Drop Preview Overlay */}
              {dropPreview && draggedItem !== null && (
                <div className="absolute inset-0 grid grid-rows-12 gap-1 pointer-events-none">
                  <div
                    className="bg-torus-accent-color/50 border-2 border-dashed rounded shadow-lg transition-all duration-200"
                    style={{
                      gridColumn: 1,
                      gridRowStart: dropPreview.start,
                      gridRowEnd: dropPreview.end,
                      backgroundColor: `${hexToRgba("var(--torus-accent-color)", 0.50)}`,
                      borderColor : `${hexToRgba("var(--torus-accent-color)",0.80)}`
                    }}
                  />
                </div>
              )}

              {/* 2️⃣ Overlay grid for active items */}
              <div className="absolute inset-0 grid grid-rows-12 gap-1 pointer-events-none">
                {activeItems
                  .map((item, originalIndex) => ({ item, originalIndex }))
                  .filter(({ item }) => !item.name.includes("logo"))
                  .map(({ item, originalIndex }) => (
                    <div
                      key={`active-${item.name}`}
                      className={`bg-torus-bg border rounded flex flex-col items-center justify-between px-1 py-1 font-medium pointer-events-auto border-torus-border group transition-opacity relative ${draggedItem === originalIndex && dragSource === "active"
                        ? "opacity-50"
                        : ""
                        } ${resizingItem?.index === originalIndex ? "cursor-ns-resize" : ""}`}
                      style={{
                        gridColumn: 1,
                        gridRow: item.gridRow,
                        fontSize: `${fontSize * 0.8}vw`,
                      }}
                      onDragStart={(e) => handleDragStart(e, originalIndex, "active")}
                      onDragOver={(e) => e.preventDefault()}
                      onDragEnd={handleDragEnd}
                      draggable={!resizingItem}
                      title={item?.name}
                    >
                      {/* Top resize handle */}
                      <div
                        className="absolute top-0 left-0 right-0 h-1 rounded-t cursor-ns-resize hover:bg-torus-accent-color/50 z-10"
                        onMouseDown={(e) => handleResizeStart(e, originalIndex, "top")}
                        onClick={(e) => e.stopPropagation()}
                        onMouseEnter={(e) => {
                          (e.currentTarget as HTMLDivElement).style.backgroundColor = hexToRgba("var(--torus-accent-color)", 0.85);
                        }}
                        onMouseLeave={(e) => {
                          (e.currentTarget as HTMLDivElement).style.backgroundColor = 'transparent';
                        }}
                      />

                      <div className="w-full flex items-center justify-between gap-[0.5vw] pointer-events-none flex-1">
                        <div className="flex items-center gap-[0.5vw]">
                          <SixDotsSvg fill="var(--torus-text)" />
                          <span className="truncate">{item.name}</span>
                        </div>
                        <button
                          className="outline-none group-hover:opacity-100 opacity-0 hover:bg-[#F1433626] p-1 rounded pointer-events-auto z-10"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteItems(item.name);
                          }}
                        >
                          <DeleteIcon
                            fill="#EF4444"
                            height=".8vw"
                            width=".8vw"
                          />
                        </button>
                      </div>

                      {/* Bottom resize handle */}
                      <div
                        className="absolute bottom-0 left-0 right-0 h-1 rounded-b cursor-ns-resize hover:bg-torus-accent/100 z-10"
                        onMouseDown={(e) =>
                          handleResizeStart(e, originalIndex, "bottom")
                        }
                        onMouseEnter={(e) => {
                          (e.currentTarget as HTMLDivElement).style.backgroundColor = hexToRgba("var(--torus-accent-color)", 0.85);
                        }}
                        onMouseLeave={(e) => {
                          (e.currentTarget as HTMLDivElement).style.backgroundColor = 'transparent';
                        }}
                        onClick={(e) => e.stopPropagation()}
                      />
                    </div>
                  ))}
              </div>


            </div>
          </div>
        </div>

        {/* Deleted Items Section */}
        {deletedItems.length > 0 && (
          <div className="w-[20vw] py-[2vh] rounded-lg shadow-sm border border-torus-border">
            <div className="px-[1vw] h-[100%] ">
              <h2
                style={{ fontSize: `${fontSize * 0.75}vw` }}
                className="font-semibold text-torus-text mb-3"
              >
                Available Items (Drag to sidebar)
              </h2>
              <div className="grid grid-rows-12 gap-1 h-[100%] ">
                {deletedItems
                  .map((item, originalIndex) => ({ item, originalIndex }))
                  .filter(({ item }) => !item.name.includes("logo"))
                  .map(({ item, originalIndex }) => {
                    const height =
                      defaultHeight[item.name as keyof typeof defaultHeight] ??
                      1;
                    return (
                      <div
                        key={`deleted-${item.name}-${originalIndex}`}
                        draggable
                        onDragStart={(e) =>
                          handleDragStart(e, originalIndex, "deleted")
                        }
                        onDragOver={(e) => e.preventDefault()}
                        onDragEnd={handleDragEnd}
                        className={`bg-gray-100 border-2 border-gray-300 rounded-md px-2 py-2 flex items-center gap-2 cursor-move hover:border-gray-400 hover:bg-gray-200 transition-all ${draggedItem === originalIndex && dragSource === "deleted"
                          ? "opacity-50"
                          : ""
                          }`}
                        style={{
                          fontSize: `${fontSize * 0.7}vw`,
                          gridColumn: 1,
                          gridRow: `span ${height}`,
                        }}
                      title={item?.name}
                      >
                        <SixDotsSvg fill="gray" />
                        <span className="font-medium text-gray-600 capitalize truncate">
                          {item.name}
                        </span>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default NavBarStyleVertical;

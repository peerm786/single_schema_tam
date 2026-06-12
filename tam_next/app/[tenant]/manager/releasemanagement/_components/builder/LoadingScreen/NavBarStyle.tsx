import React, { useState, useEffect } from "react";
import { useNavBarStyleContext } from ".";
import NavBarStyleVertical from "./NavBarStyleVertical";
import { useBuilder } from "..";
import { useAppearanceStore } from "@/lib/store/appearance";
import { Toast } from "@/components/Toast";
import { DeleteIcon, SixDotsSvg } from "@/app/[tenant]/constants/SVGApplications";

const NavBarStyle = () => {
  const { appearanceDataObj } = useBuilder();
  const { fontSize } = useAppearanceStore();
  const defaultWidth = {
    logo: 1,
    "app logo": 2,
    "menu items": 5,
    "opr matrix": 3,
    profile: 1,
  };

  const { activeItems, setActiveItems, deletedItems, setDeletedItems } = useNavBarStyleContext();

  const [draggedItem, setDraggedItem] = useState<number | null>(null);
  const [dragSource, setDragSource] = useState<string | null>(null);
  const [dropTargetIndex, setDropTargetIndex] = useState<number | null>(null);
  const [resizingItem, setResizingItem] = useState<{
    index: number;
    edge: "left" | "right";
    startX: number;
    originalStart: number;
    originalEnd: number;
  } | null>(null);

  // Convert grid notation from builder (1/2 = column 1) to visual grid (1-indexed)
  const parseGridColumn = (gridColumn: string) => {
    if (!gridColumn) return { start: 1, end: 2 };
    const [start, end] = gridColumn.split("/").map(Number);
    return { start, end };
  };

  // Get visual width (how many columns it spans)
  const getWidth = (item: any) => {
    if (!item?.gridColumn) return 1;
    const { start, end } = parseGridColumn(item.gridColumn);
    return end - start;
  };

  const getColumnBounds = (item: any) => {
    if (!item?.gridColumn) return { start: 1, end: 2 };
    return parseGridColumn(item.gridColumn);
  };

  // Check if a range overlaps with existing items
  const hasOverlap = (start: number, end: number, excludeIndex?: number) => {
    return activeItems
      .map((item: any, originalIndex: number) => ({ item, originalIndex }))
      .filter(({ item }) => item.gridColumn)
      .some(({ item, originalIndex }) => {
        if (excludeIndex !== undefined && originalIndex === excludeIndex)
          return false;

        const bounds = parseGridColumn(item.gridColumn);
        return !(end <= bounds.start || start >= bounds.end);
      });
  };

  // Find the nearest available position
  const findNearestAvailablePosition = (
    startIndex: number,
    width: number,
    excludeIndex?: number,
  ) => {
    let start = startIndex;
    let end = start + width;

    // If the position is already valid, return it
    if (end <= 13 && !hasOverlap(start, end, excludeIndex)) {
      return { start, end };
    }

    // Try positions to the right
    for (let i = startIndex; i <= 13 - width; i++) {
      if (!hasOverlap(i, i + width, excludeIndex)) {
        return { start: i, end: i + width };
      }
    }

    // Try positions to the left
    for (let i = startIndex - 1; i >= 1; i--) {
      if (!hasOverlap(i, i + width, excludeIndex)) {
        return { start: i, end: i + width };
      }
    }

    return null;
  };

  // Get drop preview position based on dragged item
  const getDropPreview = () => {
    if (dropTargetIndex === null || draggedItem === null) return null;

    let itemWidth = 1;
    if (dragSource === "deleted") {
      const item = deletedItems[draggedItem];
      if (item) {
        itemWidth = defaultWidth[item.name as keyof typeof defaultWidth] ?? 1;
      }
    } else if (dragSource === "active") {
      const item = activeItems[draggedItem];
      if (item) {
        itemWidth = getWidth(item);
      }
    }

    const position = findNearestAvailablePosition(
      dropTargetIndex + 1, // Convert to 1-indexed
      itemWidth,
      dragSource === "active" ? draggedItem : undefined,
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

  // Drop handler for restoring deleted items
  const handleDropToGrid = (startIndexOfGrid: number) => {
    if (draggedItem === null || dragSource !== "deleted") return;

    const itemToRestore = deletedItems[draggedItem];
    if (!itemToRestore) return;

    const defaultWidthOfItemToRestore =
      defaultWidth[itemToRestore?.name as keyof typeof defaultWidth] ?? 1;

    const position = findNearestAvailablePosition(
      startIndexOfGrid,
      defaultWidthOfItemToRestore,
    );

    if (position) {
      const newDeletedItems = deletedItems.filter(
        (_: any, i: number) => i !== draggedItem,
      );
      const newActiveItems = [...activeItems];

      // Store in format: start/end where end = start + width
      itemToRestore["gridColumn"] = `${position.start}/${position.end}`;
      newActiveItems.push(itemToRestore);

      setActiveItems(newActiveItems);
      setDeletedItems(newDeletedItems);
    } else {
      Toast("warning", "No space available to place this item");
    }

    setDraggedItem(null);
    setDragSource(null);
    setDropTargetIndex(null);
  };

  // Find item at a specific grid position
  const findItemAtPosition = (gridPosition: number, excludeIndex?: number) => {
    return activeItems
      .map((item: any, index: number) => ({ item, index }))
      .filter(({ item }) => item.gridColumn)
      .find(({ item, index }) => {
        if (excludeIndex !== undefined && index === excludeIndex) return false;
        const { start, end } = parseGridColumn(item.gridColumn);
        return gridPosition >= start && gridPosition < end;
      });
  };

  // Swap/reshuffle handler
  const handleReshuffleInGrid = (startIndexOfGrid: number) => {
    if (draggedItem === null || dragSource !== "active") return;

    const itemToMove = activeItems[draggedItem];
    if (!itemToMove) return;

    const itemWidth = getWidth(itemToMove);
    const originalPosition = parseGridColumn(itemToMove.gridColumn as string);

    // Check if there's an item at the drop position
    const itemAtTarget = findItemAtPosition(startIndexOfGrid, draggedItem);

    const newActiveItems = [...activeItems];

    if (itemAtTarget) {
      // Swap: Move the target item to where the dragged item was
      const targetItemWidth = getWidth(itemAtTarget.item);

      // Calculate new position for dragged item
      const targetBounds = parseGridColumn(itemAtTarget.item.gridColumn);

      // Place dragged item at target's position
      newActiveItems[draggedItem] = {
        ...itemToMove,
        gridColumn: `${targetBounds.start}/${targetBounds.start + itemWidth}`,
      };

      // Place target item at dragged item's original position
      newActiveItems[itemAtTarget.index] = {
        ...itemAtTarget.item,
        gridColumn: `${originalPosition.start}/${originalPosition.start + targetItemWidth}`,
      };

      setActiveItems(newActiveItems);
    } else {
      // No item at target - find nearest available position
      const position = findNearestAvailablePosition(
        startIndexOfGrid,
        itemWidth,
        draggedItem,
      );

      if (position) {
        newActiveItems[draggedItem] = {
          ...itemToMove,
          gridColumn: `${position.start}/${position.end}`,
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
      (item: any) => item.name === itemName,
    );
    if (!itemToDelete) return;

    setDeletedItems((prev: any) => {
      const existingItem = prev.find((item: any) => item.name === itemName);
      if (!existingItem) {
        return [...prev, itemToDelete];
      } else {
        return prev;
      }
    });
    setActiveItems((prev: any) => {
      return prev.filter((item: any) => item.name !== itemName);
    });
  };

  // Resize handlers
  const handleResizeStart = (
    e: React.MouseEvent,
    index: number,
    edge: "left" | "right",
  ) => {
    e.preventDefault();
    e.stopPropagation();

    const item = activeItems[index];
    if (!item?.gridColumn) return;

    const { start, end } = parseGridColumn(item.gridColumn);

    setResizingItem({
      index,
      edge,
      startX: e.clientX,
      originalStart: start,
      originalEnd: end,
    });
  };

  useEffect(() => {
    if (!resizingItem) return;

    const handleMouseMove = (e: MouseEvent) => {
      const { index, edge, startX, originalStart, originalEnd } = resizingItem;
      const item = activeItems[index];
      if (!item) return;

      const deltaX = e.clientX - startX;
      const gridElement = document.querySelector(".resize-grid-container");
      if (!gridElement) return;

      const gridWidth = gridElement.clientWidth;
      const columnWidth = gridWidth / 12;
      const columnChange = Math.round(deltaX / columnWidth);

      let newStart = originalStart;
      let newEnd = originalEnd;

      if (edge === "right") {
        newEnd = originalEnd + columnChange;
        newEnd = Math.max(originalStart + 1, Math.min(13, newEnd));
      } else if (edge === "left") {
        newStart = originalStart + columnChange;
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
          gridColumn: `${newStart}/${newEnd}`,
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

  if (appearanceDataObj?.navigationStyles === "vertical") {
    return <NavBarStyleVertical />;
  }

  // return (
  //   <div className="flex flex-col gap-[1vh] w-[80vw] h-full px-[1vw] py-[1vh]">
  //     <div className="flex flex-col gap-[.1vh] items-start">
  //       <h1
  //         style={{ fontSize: `${fontSize * 0.85}vw` }}
  //         className="text-torus-text"
  //       >
  //         Menu Bar
  //       </h1>
  //       <span
  //         style={{ fontSize: `${fontSize * 0.7}vw` }}
  //         className="text-torus-text-opacity-35"
  //       >
  //         Customize the menu bar to suit your needs. Drag to reorder items.
  //         Resize horizontally by dragging edges.
  //       </span>
  //       {/* <span
  //         style={{ fontSize: `${fontSize * 0.65}vw` }}
  //         className="text-torus-text-opacity-25 italic"
  //       >
  //         Note: Column positions are 1-indexed (1/2 means column 1, 12/13 means column 12)
  //       </span> */}
  //     </div>

  //     {/* Active Items Grid */}
  //     <div className="bg-torus-bg-card w-[70vw] py-[1vh] rounded-lg shadow-sm border border-torus-border">
  //       <div className="px-[.5vw]">
  //         {/* Grid labels */}
  //         {/* <div className="grid grid-cols-12 gap-1 mb-1">
  //           {[...Array(12)].map((_, i) => (
  //             <div
  //               key={`label-${i}`}
  //               className="text-center text-xs text-torus-text-opacity-50"
  //               style={{ fontSize: `${fontSize * 0.6}vw` }}
  //             >
  //               {i + 1}
  //             </div>
  //           ))}
  //         </div> */}

  //         <div className="relative border-gray-300 rounded-lg min-h-[5vh]">
  //           {/* 1️⃣ Base dashed grid */}
  //           <div className="grid grid-cols-12 gap-1 resize-grid-container">
  //             {[...Array(12)].map((_, i) => (
  //               <div
  //                 key={`grid-cell-${i}`}
  //                 className="border-2 border-dashed min-h-[5vh] rounded border-gray-200"
  //                 onDragOver={(e) => {
  //                   e.preventDefault();
  //                 }}
  //                 onDragEnter={(e) => {
  //                   e.preventDefault();
  //                   if (draggedItem !== null) {
  //                     setDropTargetIndex(i);
  //                   }
  //                 }}
  //                 onDragLeave={(e) => {
  //                   e.preventDefault();
  //                   if (dropTargetIndex === i) {
  //                     setDropTargetIndex(null);
  //                   }
  //                 }}
  //                 onDrop={(e) => {
  //                   e.preventDefault();
  //                   if (dragSource === "deleted" && draggedItem !== null) {
  //                     handleDropToGrid(i + 1); // Drop at visual column (1-indexed)
  //                   } else if (
  //                     dragSource === "active" &&
  //                     draggedItem !== null
  //                   ) {
  //                     handleReshuffleInGrid(i + 1);
  //                   }
  //                 }}
  //               />
  //             ))}
  //           </div>

  //           {/* Drop Preview Overlay */}
  //           {dropPreview && draggedItem !== null && (
  //             <div className="absolute inset-0 grid grid-cols-12 gap-1 pointer-events-none">
  //               <div
  //                 className="bg-torus-accent-color/30 border-2 border-dashed border-torus-accent/50 rounded shadow-lg transition-all duration-200"
  //                 style={{
  //                   gridColumnStart: dropPreview.start,
  //                   gridColumnEnd: dropPreview.end,
  //                   gridRow: 1,
  //                   backgroundColor: `${hexToRgba("var(--torus-accent-color)", 0.5)}`,
  //                   borderColor: `${hexToRgba("var(--torus-accent-color)", 0.8)}`,
  //                 }}
  //               />
  //             </div>
  //           )}

  //           {/* 2️⃣ Overlay grid for active items */}
  //           <div className="absolute inset-0 grid grid-cols-12 gap-1 pointer-events-none">
  //             {activeItems
  //               .map((item: any, originalIndex: number) => ({
  //                 item,
  //                 originalIndex,
  //               }))
  //               .filter(({ item }) => item.gridColumn)
  //               .map(({ item, originalIndex }) => {
  //                 const { start, end } = parseGridColumn(item.gridColumn);
  //                 return (
  //                   <div
  //                     key={`active-${item.name}`}
  //                     className={`bg-torus-bg border rounded flex items-center justify-between px-2 font-medium pointer-events-auto border-torus-border gap-2 group transition-opacity relative ${
  //                       draggedItem === originalIndex && dragSource === "active"
  //                         ? "opacity-50"
  //                         : ""
  //                     } ${resizingItem?.index === originalIndex ? "cursor-ew-resize" : "cursor-move"}`}
  //                     style={{
  //                       // Use start for grid-column-start, end for grid-column-end
  //                       gridColumnStart: start,
  //                       gridColumnEnd: end,
  //                       gridRow: 1,
  //                       fontSize: `${fontSize * 0.8}vw`,
  //                     }}
  //                     onDragStart={(e) =>
  //                       handleDragStart(e, originalIndex, "active")
  //                     }
  //                     onDragOver={(e) => e.preventDefault()}
  //                     onDragEnd={handleDragEnd}
  //                     draggable={!resizingItem}
  //                     title={item?.name}
  //                   >
  //                     {/* Left resize handle */}
  //                     <div
  //                       className="absolute left-0 top-0 bottom-0 w-2 rounded-l cursor-ew-resize hover:bg-torus-accent-color/50 z-10"
  //                       onMouseDown={(e) =>
  //                         handleResizeStart(e, originalIndex, "left")
  //                       }
  //                       onMouseEnter={(e) => {
  //                         (
  //                           e.currentTarget as HTMLDivElement
  //                         ).style.backgroundColor = hexToRgba(
  //                           "var(--torus-accent-color)",
  //                           0.85,
  //                         );
  //                       }}
  //                       onMouseLeave={(e) => {
  //                         (
  //                           e.currentTarget as HTMLDivElement
  //                         ).style.backgroundColor = "transparent";
  //                       }}
  //                       onClick={(e) => e.stopPropagation()}
  //                     />

  //                     <div className="w-full flex gap-[0.5vw] items-center overflow-hidden pointer-events-none">
  //                       <SixDotsSvg fill="var(--torus-text)" />
  //                       <span className="truncate">{item.name}</span>
  //                     </div>
  //                     <button
  //                       className="outline-none group-hover:opacity-100 opacity-0 hover:bg-[#F1433626] p-1 rounded flex-shrink-0 pointer-events-auto z-10"
  //                       onClick={(e) => {
  //                         e.stopPropagation();
  //                         handleDeleteItems(item.name);
  //                       }}
  //                     >
  //                       <DeleteIcon fill="#EF4444" height=".8vw" width=".8vw" />
  //                     </button>

  //                     {/* Right resize handle */}
  //                     <div
  //                       className="absolute right-0 top-0 bottom-0 w-2 cursor-ew-resize rounded-r hover:bg-torus-accent-color/50 z-10"
  //                       onMouseDown={(e) =>
  //                         handleResizeStart(e, originalIndex, "right")
  //                       }
  //                       onMouseEnter={(e) => {
  //                         (
  //                           e.currentTarget as HTMLDivElement
  //                         ).style.backgroundColor = hexToRgba(
  //                           "var(--torus-accent-color)",
  //                           0.85,
  //                         );
  //                       }}
  //                       onMouseLeave={(e) => {
  //                         (
  //                           e.currentTarget as HTMLDivElement
  //                         ).style.backgroundColor = "transparent";
  //                       }}
  //                       onClick={(e) => e.stopPropagation()}
  //                     />
  //                   </div>
  //                 );
  //               })}
  //           </div>

  //           {/* Empty state */}
  //           {activeItems.length === 0 && draggedItem && (
  //             <div className="absolute inset-0 flex items-center justify-center text-torus-text text-sm pointer-events-none">
  //               Drop items here to add them to the menu bar
  //             </div>
  //           )}
  //         </div>
  //       </div>
  //     </div>

  //     {/* Deleted Items Section */}
  //     {deletedItems.length > 0 && (
  //       <div className="w-[68vw] py-[2vh] rounded-lg shadow-sm border border-torus-border">
  //         <div className="px-[1vw]">
  //           <h2
  //             style={{ fontSize: `${fontSize * 0.75}vw` }}
  //             className="font-semibold text-gray-600 mb-3"
  //           >
  //             Available Items (Drag to menu bar)
  //           </h2>
  //           <div className="grid grid-cols-12 gap-2">
  //             {deletedItems.map((item: any, index: number) => {
  //               const width =
  //                 defaultWidth[item.name as keyof typeof defaultWidth] ?? 1;
  //               return (
  //                 <div
  //                   key={`deleted-${item.name}`}
  //                   draggable
  //                   onDragStart={(e) => handleDragStart(e, index, "deleted")}
  //                   onDragOver={(e) => e.preventDefault()}
  //                   onDragEnd={handleDragEnd}
  //                   className={`bg-gray-100 border-2 border-gray-300 rounded-md px-2 py-2 flex items-center justify-start gap-2 cursor-move hover:border-gray-400 hover:bg-gray-200 transition-all ${
  //                     draggedItem === index && dragSource === "deleted"
  //                       ? "opacity-50"
  //                       : ""
  //                   }`}
  //                   style={{
  //                     gridColumn: `span ${width}`,
  //                     fontSize: `${fontSize * 0.7}vw`,
  //                   }}
  //                   title={item?.name}
  //                 >
  //                   <SixDotsSvg fill="gray" />
  //                   <span className="font-medium text-gray-600 capitalize truncate">
  //                     {item.name}
  //                   </span>
  //                 </div>
  //               );
  //             })}
  //           </div>
  //         </div>
  //       </div>
  //     )}
  //   </div>
  // );

return (
  <div className="flex flex-col gap-[1vh] w-full h-full px-[1vw] py-[1vh]">
    <div className="flex flex-col gap-[.1vh] items-start">
      <h1
        style={{ fontSize: `${fontSize * 0.85}vw` }}
        className="text-torus-text font-medium"
      >
        Menu Bar
      </h1>
      <span
        style={{ fontSize: `${fontSize * 0.7}vw` }}
        className="text-torus-text-opacity-35"
      >
        Rearrange the menu bar to your liking using drag and drop. Resize vertically by dragging edges.
      </span>
    </div>

    {/* Side by side layout */}
    <div className="flex gap-[1vw] w-full h-full">

      {/* Left — Drop Zone (vertical single column grid) */}
      <div className="flex-1 max-w-[18vw] rounded-lg border border-torus-border bg-torus-bg-card p-[0.5vw]">
        <div className="relative h-full min-h-[60vh]">

          {/* Dashed rows background */}
          <div className="flex flex-col gap-1 h-full">
            {[...Array(12)].map((_, i) => (
              <div
                key={`grid-cell-${i}`}
                className="flex-1 border-2 border-dashed rounded border-gray-200 min-h-[4vh]"
                onDragOver={(e) => e.preventDefault()}
                onDragEnter={(e) => {
                  e.preventDefault();
                  if (draggedItem !== null) setDropTargetIndex(i);
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  if (dropTargetIndex === i) setDropTargetIndex(null);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (dragSource === "deleted" && draggedItem !== null) {
                    handleDropToGrid(i + 1);
                  } else if (dragSource === "active" && draggedItem !== null) {
                    handleReshuffleInGrid(i + 1);
                  }
                }}
              />
            ))}
          </div>

          {/* Active items overlay */}
          <div className="absolute inset-0 flex flex-col gap-1 pointer-events-none">
            {activeItems
              .map((item: any, originalIndex: number) => ({ item, originalIndex }))
              .filter(({ item }) => item.gridRow)
              .map(({ item, originalIndex }) => {
                const { start, end } = parseGridColumn(item.gridRow);
                return (
                  <div
                    key={`active-${item.name}`}
                    className={`bg-torus-bg border border-torus-border rounded flex items-center justify-between px-[0.5vw] font-medium pointer-events-auto gap-2 group transition-opacity relative ${
                      draggedItem === originalIndex && dragSource === "active" ? "opacity-50" : ""
                    }`}
                    style={{
                      gridRowStart: start,
                      gridRowEnd: end,
                      fontSize: `${fontSize * 0.8}vw`,
                      minHeight: "4vh",
                    }}
                    onDragStart={(e) => handleDragStart(e, originalIndex, "active")}
                    onDragOver={(e) => e.preventDefault()}
                    onDragEnd={handleDragEnd}
                    draggable={!resizingItem}
                    title={item?.name}
                  >
                    <div className="w-full flex gap-[0.5vw] items-center overflow-hidden pointer-events-none">
                      <SixDotsSvg fill="var(--torus-text)" />
                      <span className="truncate capitalize">{item.name}</span>
                    </div>
                    <button
                      className="outline-none group-hover:opacity-100 opacity-0 hover:bg-[#F1433626] p-1 rounded flex-shrink-0 pointer-events-auto z-10"
                      onClick={(e) => { e.stopPropagation(); handleDeleteItems(item.name); }}
                    >
                      <DeleteIcon fill="#EF4444" height=".8vw" width=".8vw" />
                    </button>
                  </div>
                );
              })}
          </div>

          {/* Empty state */}
          {activeItems.length === 0 && (
            <div
              className="absolute inset-0 flex items-center justify-center text-torus-text-opacity-50 pointer-events-none"
              style={{ fontSize: `${fontSize * 0.7}vw` }}
            >
              Drop items here
            </div>
          )}
        </div>
      </div>

      {/* Right — Available Items */}
      {deletedItems.length > 0 && (
        <div className="w-[22vw] rounded-lg border border-torus-border p-[0.5vw]">
          <h2
            style={{ fontSize: `${fontSize * 0.75}vw` }}
            className="font-semibold text-torus-text mb-[1vh]"
          >
            Available Items (Drag to sidebar)
          </h2>
          <div className="flex flex-col gap-[1vh]">
            {deletedItems.map((item: any, index: number) => {
              const width = defaultWidth[item.name as keyof typeof defaultWidth] ?? 1;
              return (
                <div
                  key={`deleted-${item.name}`}
                  draggable
                  onDragStart={(e) => handleDragStart(e, index, "deleted")}
                  onDragOver={(e) => e.preventDefault()}
                  onDragEnd={handleDragEnd}
                  className={`bg-torus-bg-card border border-torus-border rounded-lg px-[0.5vw] py-[3vh] flex items-center gap-[0.5vw] cursor-move hover:border-torus-accent-color transition-all ${
                    draggedItem === index && dragSource === "deleted" ? "opacity-50" : ""
                  }`}
                  style={{ fontSize: `${fontSize * 0.7}vw` }}
                  title={item?.name}
                >
                  <SixDotsSvg fill="var(--torus-text-opacity-50)" />
                  <span className="font-medium text-torus-text capitalize truncate">
                    {item.name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

    </div>
  </div>
);
};

export default NavBarStyle;

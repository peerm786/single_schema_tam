import { useGetAllXmlData } from "@/lib/query/message/messageSchema.query";
import { useEffect, useMemo, useRef, useState } from "react";
import { BiChevronDown, BiChevronRight } from "react-icons/bi";
import { Button, Input, SearchField } from "react-aria-components";
import {
  ArrowBackward,
  SearchIcon,
} from "@/app/[tenant]/constants/SVGApplications";
import { useAppearanceStore } from "@/lib/store/appearance";
import {
  useCreateSchemaXmlMapping,
  useDeleteSchemaXmlMapping,
  useGetAllSchemaXmlMapping,
  useUpdateSchemaXmlMapping,
} from "@/lib/query/message/messageSchemaXmlMapping.query";
import {
  useGetAllProductDataList,
  useGetAllProductDataListById,
} from "@/lib/query/productDataSchema.query";
import SearchableDropdown from "@/components/SearchableDropdown";
import SwitchComponent from "@/components/switch";

// ---------- Types ----------
type SchemaField = {
  tammsf_id?: number;
  tamms_id?: number | string;
  parent_field_id?: number | null;
  sub_schema_id?: number | null;
  name?: string;
  xml_tag?: string;
  is_attribute?: boolean;
  short_name?: string;
  full_name?: string;
  xml_root_tag?: string;
  description?: string;
  children?: SchemaField[];
};

type Connection = {
  id: string;
  fromId: string;
  toId: string;
  tammsfm_id?: number;
  mapping?: string;
  direction?: "INWARD" | "OUTWARD";
  data_schema_id?: number;
};

export default function SchemaMapper({
  selectedSchemaData,
  setSelectedSchemaData,
}: {
  selectedSchemaData: any;
  setSelectedSchemaData: any;
}) {
  const { data: xmlData } = useGetAllXmlData(selectedSchemaData.tamms_id);
  const { fontSize } = useAppearanceStore();
  const containerRef = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(
    {},
  );
  const [connections, setConnections] = useState<Connection[]>([]);
  const [lines, setLines] = useState<{ id: string; d: string }[]>([]);
  const [pendingFromId, setPendingFromId] = useState<string | null>(null);
  const [pendingUpdateConnId, setPendingUpdateConnId] = useState<string | null>(
    null,
  );
  const [mousePos, setMousePos] = useState<{ x: number; y: number } | null>(
    null,
  );
  const [tempLine, setTempLine] = useState<string | null>(null);
  const [hoveredLineId, setHoveredLineId] = useState<string | null>(null);
  const [searchTermForSchema, setSearchTermForSchema] = useState("");
  const [searchTermForProductData, setSearchTermForProductData] = useState("");
  const [searchForDropDownProductData, setSearchForDropDownProductData] =
    useState("");
  const [selectedproductSchema, setSelectedProductSchema] = useState<any>([]);
  const [selectedField, setSelectedField] = useState<SchemaField>({});
  const [direction, setDirection] = useState<"INWARD" | "OUTWARD">("OUTWARD");

  const { data: productDataList, isLoading: productDataListLoading } =
    useGetAllProductDataList(searchForDropDownProductData);
  const { mutate: create } = useCreateSchemaXmlMapping();
  const { mutate: update } = useUpdateSchemaXmlMapping();
  const { mutate: deleteXmlMapping } = useDeleteSchemaXmlMapping();

  const selectedProductId = useMemo(() => {
    if (selectedproductSchema.length) {
      return productDataList?.data?.find(
        (item: any) => item.schema_name === selectedproductSchema[0],
      )?.tampds_id;
    }
  }, [selectedproductSchema, productDataList]);

  const { data: productDataSchema } =
    useGetAllProductDataListById(selectedProductId);

  // ═══════════════════════════════════════════════════════════════
  // LEFT SIDE SEARCH — hierarchy aware (keeps matched + ancestors)
  // ═══════════════════════════════════════════════════════════════

  const visibleKeysForSearch = useMemo(() => {
    if (!searchTermForSchema.trim()) return null; // null = show all

    const term = searchTermForSchema.toLowerCase();
    const visibleKeys = new Set<string>();

    const walk = (node: SchemaField, key: string): boolean => {
      const selfMatch =
        (node.xml_tag || "").toLowerCase().includes(term) ||
        (node.name || "").toLowerCase().includes(term) ||
        (node.xml_root_tag || "").toLowerCase().includes(term) ||
        (node.full_name || "").toLowerCase().includes(term);

      let childMatched = false;
      (node.children || []).forEach((c, i) => {
        if (walk(c, `${key}-${i}`)) childMatched = true;
      });

      if (selfMatch || childMatched) {
        visibleKeys.add(key);
        return true;
      }
      return false;
    };

    if (xmlData) walk(xmlData, "root");
    return visibleKeys;
  }, [searchTermForSchema, xmlData]);

  useEffect(() => {
    if (!visibleKeysForSearch) return;
    setExpanded((prev) => {
      const next = { ...prev };
      visibleKeysForSearch.forEach((k) => {
        next[k] = true;
      });
      return next;
    });
  }, [visibleKeysForSearch]);

  // ----- Flatten schema_json -----
  const formattedSchemaFields = useMemo(() => {
    const schemaJson = productDataSchema?.data?.schema_json || {};
    const flatten = (
      obj: any,
      path = "",
      parent = "",
      result: any[] = [],
    ): any[] => {
      Object.entries(obj).forEach(([key, value]: any) => {
        const currentPath = path ? `${path}.${key}` : key;
        if (Array.isArray(value)) {
          result.push({
            type: "group",
            key,
            value: "",
            parent,
            mappingPath: currentPath,
          });
          value.forEach((item: any, idx: number) => {
            if (item && typeof item === "object") {
              flatten(item, `${currentPath}.${idx}`, currentPath, result);
            } else {
              result.push({
                type: "field",
                key: `[${idx}]`,
                value: item,
                parent: currentPath,
                mappingPath: `${currentPath}.${idx}`,
              });
            }
          });
        } else if (value && typeof value === "object") {
          result.push({
            type: "group",
            key,
            value: "",
            parent,
            mappingPath: currentPath,
          });
          flatten(value, currentPath, currentPath, result);
        } else {
          result.push({
            type: "field",
            key,
            value,
            parent,
            mappingPath: currentPath,
          });
        }
      });
      return result;
    };
    return flatten(schemaJson);
  }, [productDataSchema]);

  // ═══════════════════════════════════════════════════════════════
  // RIGHT SIDE SEARCH — hierarchy aware
  // ═══════════════════════════════════════════════════════════════

  // Set of mappingPaths that should be visible (matched + ancestors + descendants of matched groups)
  const visibleRightPaths = useMemo(() => {
    if (!searchTermForProductData.trim()) return null;

    const term = searchTermForProductData.toLowerCase();
    const matched = new Set<string>();

    // Step 1: Direct matches (key OR mappingPath OR value)
    formattedSchemaFields.forEach((f: any) => {
      const keyMatch = (f.key || "").toLowerCase().includes(term);
      const pathMatch = (f.mappingPath || "").toLowerCase().includes(term);
      const valueMatch = String(f.value || "")
        .toLowerCase()
        .includes(term);
      if (keyMatch || pathMatch || valueMatch) {
        matched.add(f.mappingPath);
      }
    });

    // Step 2: Add ancestor paths of matched items
    const visible = new Set<string>(matched);
    matched.forEach((path) => {
      const parts = path.split(".");
      let acc = "";
      parts.forEach((p, i) => {
        acc = acc ? `${acc}.${p}` : p;
        if (i < parts.length - 1) visible.add(acc);
      });
    });

    // Step 3: For matched group, include all descendants
    formattedSchemaFields.forEach((f: any) => {
      if (f.type === "group" && matched.has(f.mappingPath)) {
        formattedSchemaFields.forEach((other: any) => {
          if (other.mappingPath.startsWith(f.mappingPath + ".")) {
            visible.add(other.mappingPath);
          }
        });
      }
    });

    return visible;
  }, [formattedSchemaFields, searchTermForProductData]);

  // Filtered fields — only those whose paths are in visibleRightPaths
  const filteredFields = useMemo(() => {
    if (!visibleRightPaths) return formattedSchemaFields;
    return formattedSchemaFields.filter((f: any) =>
      visibleRightPaths.has(f.mappingPath),
    );
  }, [formattedSchemaFields, visibleRightPaths]);

  // Auto-expand groups when search has matches inside
  useEffect(() => {
    if (!visibleRightPaths) return;
    setExpandedGroups((prev) => {
      const next = { ...prev };
      visibleRightPaths.forEach((path) => {
        next[path] = true;
      });
      return next;
    });
  }, [visibleRightPaths]);

  function getTammsfIds(obj: any, result: number[] = []): number[] {
    if (Array.isArray(obj)) {
      obj.forEach((item) => getTammsfIds(item, result));
    } else if (obj && typeof obj === "object") {
      if (obj.tammsf_id !== undefined) result.push(obj.tammsf_id);
      Object.values(obj).forEach((value) => getTammsfIds(value, result));
    }
    return result;
  }

  const uniqueIds = [...new Set(getTammsfIds(xmlData))];

  // ----- Current product mappings (for drawing lines) -----
  const { data: schemaProductLinkedData } = useGetAllSchemaXmlMapping({
    fieldId: uniqueIds,
    schemaId: selectedProductId,
  });

  // ----- ALL mappings across all products (for cross-product indicator) -----
  const { data: allProductMappings } = useGetAllSchemaXmlMapping({
    fieldId: uniqueIds,
    schemaId: 0,
  });

  const hydrateConnectionsFromAPI = (apiData: any[]) => {
    if (!apiData?.length) return [];
    return apiData.map((item: any) => ({
      id: `conn-${item.tammsfm_id}`,
      fromId: `dot-${item.msg_sch_field_id}`,
      toId: `field-${item.mapping}`,
      tammsfm_id: item.tammsfm_id,
      mapping: item.mapping,
      direction: item.direction,
      data_schema_id: item.data_schema_id,
    }));
  };

  useEffect(() => {
    if (!schemaProductLinkedData?.data) {
      setConnections([]);
      return;
    }
    setConnections(hydrateConnectionsFromAPI(schemaProductLinkedData.data));
  }, [schemaProductLinkedData, selectedProductId]);

  // ---------- Map: tammsf_id → mappings in OTHER products ----------
  const otherProductMappingsByField = useMemo(() => {
    const map: Record<number, any[]> = {};
    if (!allProductMappings?.data) return map;
    allProductMappings.data.forEach((item: any) => {
      if (item.data_schema_id === selectedProductId) return;
      if (!map[item.msg_sch_field_id]) map[item.msg_sch_field_id] = [];
      map[item.msg_sch_field_id].push(item);
    });
    return map;
  }, [allProductMappings, selectedProductId]);

  // ---------- Direction-filtered connections ----------
  const directionFilteredConnections = useMemo(() => {
    return connections.filter((c) => {
      if (c.id.startsWith("conn-temp-")) return true;
      return c.direction === direction;
    });
  }, [connections, direction]);

  // ---------- Search-based visible lines (only DIRECT matches, not ancestors) ----------
  const searchMatchedToIds = useMemo(() => {
    if (!visibleRightPaths) return null;
    const term = searchTermForProductData.toLowerCase();
    const directMatches = new Set<string>();
    formattedSchemaFields.forEach((f: any) => {
      const keyMatch = (f.key || "").toLowerCase().includes(term);
      const pathMatch = (f.mappingPath || "").toLowerCase().includes(term);
      const valueMatch = String(f.value || "")
        .toLowerCase()
        .includes(term);
      if (keyMatch || pathMatch || valueMatch) {
        directMatches.add(`field-${f.mappingPath}`);
      }
    });
    return directMatches;
  }, [formattedSchemaFields, searchTermForProductData, visibleRightPaths]);

  const visibleLines = useMemo(() => {
    if (!searchMatchedToIds) return lines;
    return lines.filter((l) => {
      const conn = directionFilteredConnections.find((c) => c.id === l.id);
      if (!conn) return false;
      return searchMatchedToIds.has(conn.toId);
    });
  }, [lines, searchMatchedToIds, directionFilteredConnections]);

  const isSchemaNode = (node: SchemaField) =>
    !!node.xml_root_tag && !node.xml_tag;
  const toggle = (key: string) =>
    setExpanded((p) => ({ ...p, [key]: !p[key] }));
  const toggleGroup = (key: string) =>
    setExpandedGroups((p) => ({ ...p, [key]: !p[key] }));

  useEffect(() => {
    if (!xmlData) return;
    const initial: Record<string, boolean> = {};
    const walk = (node: SchemaField, key: string) => {
      if (isSchemaNode(node)) initial[key] = true;
      (node.children || []).forEach((c, i) => walk(c, `${key}-${i}`));
    };
    walk(xmlData, "root");
    setExpanded(initial);
  }, [xmlData]);

  // ---------- Linking handlers ----------
  const handleLeftDotPress = (dotId: string, node: SchemaField) => {
    if (pendingFromId === dotId && !pendingUpdateConnId) {
      setPendingFromId(null);
      setSelectedField({});
      return;
    }
    setPendingFromId(dotId);
    setSelectedField(node);
    setPendingUpdateConnId(null);
  };

  const handleLineClickForUpdate = (connId: string) => {
    const conn = connections.find((c) => c.id === connId);
    if (!conn) return;
    const tammsfIdMatch = conn.fromId.match(/^dot-(\d+)$/);
    if (!tammsfIdMatch) return;
    const tammsfId = parseInt(tammsfIdMatch[1], 10);
    let foundNode: SchemaField | null = null;
    const walk = (node: SchemaField) => {
      if (node.tammsf_id === tammsfId) {
        foundNode = node;
        return;
      }
      (node.children || []).forEach((c) => walk(c));
    };
    walk(xmlData);
    if (foundNode) setSelectedField(foundNode);
    setPendingFromId(conn.fromId);
    setPendingUpdateConnId(connId);
  };

  const handleRightDotPress = (dotId: string, mappingPath: string) => {
    if (!pendingFromId) return;

    const exactDup = connections.find(
      (c) =>
        c.fromId === pendingFromId &&
        c.toId === dotId &&
        c.id !== pendingUpdateConnId,
    );
    if (exactDup) {
      setPendingFromId(null);
      setPendingUpdateConnId(null);
      setTempLine(null);
      return;
    }

    if (pendingUpdateConnId) {
      const targetConn = connections.find((c) => c.id === pendingUpdateConnId);
      if (targetConn?.tammsfm_id) {
        const payload = {
          msg_sch_field_id: selectedField.tammsf_id,
          data_schema_id: selectedProductId,
          direction,
          schema_code: productDataSchema?.data?.schema_code,
          mapping: mappingPath,
        };
        update({ id: targetConn.tammsfm_id, data: payload });
        setConnections((prev) =>
          prev.map((c) =>
            c.id === pendingUpdateConnId
              ? { ...c, toId: dotId, mapping: mappingPath, direction }
              : c,
          ),
        );
      }
      setPendingFromId(null);
      setPendingUpdateConnId(null);
      setTempLine(null);
      return;
    }

    const fieldId = selectedField.tammsf_id;
    const otherMappings = fieldId
      ? otherProductMappingsByField[fieldId] || []
      : [];
    const otherSameDirection = otherMappings.filter(
      (m: any) => m.direction === direction,
    );

    otherSameDirection.forEach((m: any) => {
      deleteXmlMapping(m.tammsfm_id);
    });

    const payload = {
      msg_sch_field_id: fieldId,
      data_schema_id: selectedProductId,
      direction,
      schema_code: productDataSchema?.data?.schema_code,
      mapping: mappingPath,
    };
    create(payload);

    setConnections((prev) => [
      ...prev,
      {
        id: `conn-temp-${Date.now()}-${Math.random()}`,
        fromId: pendingFromId,
        toId: dotId,
        mapping: mappingPath,
        direction,
        data_schema_id: selectedProductId,
      },
    ]);

    setPendingFromId(null);
    setPendingUpdateConnId(null);
    setTempLine(null);
  };

  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPendingFromId(null);
        setPendingUpdateConnId(null);
        setTempLine(null);
      }
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, []);

  useEffect(() => {
    if (!pendingFromId) {
      setMousePos(null);
      return;
    }
    const onMove = (e: MouseEvent) => {
      const c = containerRef.current;
      if (!c) return;
      const r = c.getBoundingClientRect();
      setMousePos({ x: e.clientX - r.left, y: e.clientY - r.top });
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [pendingFromId]);

  useEffect(() => {
    if (!pendingFromId || !mousePos) {
      setTempLine(null);
      return;
    }
    const c = containerRef.current;
    const from = document.getElementById(pendingFromId);
    if (!c || !from) return;
    const cr = c.getBoundingClientRect();
    const fr = from.getBoundingClientRect();
    const x1 = fr.left + fr.width / 2 - cr.left;
    const y1 = fr.top + fr.height / 2 - cr.top;
    const x2 = mousePos.x;
    const y2 = mousePos.y;
    const mx = (x1 + x2) / 2;
    setTempLine(`M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`);
  }, [pendingFromId, mousePos]);

  useEffect(() => {
    const compute = () => {
      const c = containerRef.current;
      if (!c) return;
      const cr = c.getBoundingClientRect();
      const next: { id: string; d: string }[] = [];
      directionFilteredConnections.forEach((conn) => {
        const f = document.getElementById(conn.fromId);
        const t = document.getElementById(conn.toId);
        if (!f || !t) return;
        const fr = f.getBoundingClientRect();
        const tr = t.getBoundingClientRect();
        const x1 = fr.left + fr.width / 2 - cr.left;
        const y1 = fr.top + fr.height / 2 - cr.top;
        const x2 = tr.left + tr.width / 2 - cr.left;
        const y2 = tr.top + tr.height / 2 - cr.top;
        const mx = (x1 + x2) / 2;
        next.push({
          id: conn.id,
          d: `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`,
        });
      });
      setLines(next);
    };
    const t = setTimeout(compute, 50);
    window.addEventListener("resize", compute);
    window.addEventListener("scroll", compute, true);
    return () => {
      clearTimeout(t);
      window.removeEventListener("resize", compute);
      window.removeEventListener("scroll", compute, true);
    };
  }, [expanded, expandedGroups, directionFilteredConnections, xmlData]);

  const deleteConnection = (connId: string) => {
    const conn = connections.find((c) => c.id === connId);
    if (!conn) return;
    if (conn.tammsfm_id) deleteXmlMapping(conn.tammsfm_id);
    setConnections((prev) => prev.filter((c) => c.id !== connId));
    setHoveredLineId(null);
  };

  const handleBack = () => setSelectedSchemaData(null);

  if (!xmlData)
    return <div className="p-[2vw] text-gray-500">Loading schema...</div>;

  // ---------- Recursive renderer (left side) ----------
  const renderNode = (node: SchemaField, key: string, depth = 0) => {
    if (visibleKeysForSearch && !visibleKeysForSearch.has(key)) {
      return null;
    }
    if (isSchemaNode(node)) {
      const isOpen = expanded[key] ?? true;
      return (
        <div key={key} className="px-[1vw] py-[1.5vh]">
          <div
            className="flex items-center justify-between px-[1.5vw] py-[1vh] rounded-md bg-torus-bg-card cursor-pointer"
            style={{ marginLeft: depth * 16 }}
            onClick={() => toggle(key)}
          >
            <span
              style={{ fontSize: `${fontSize * 0.7}vw` }}
              className="font-semibold text-torus-text"
            >
              {`<${node.xml_root_tag}>`}
            </span>
            <div className="flex items-center gap-[.5vw]">
              <span
                style={{ fontSize: `${fontSize * 0.7}vw` }}
                className="text-xs"
              >
                {node.full_name}
              </span>
              {isOpen ? (
                <BiChevronDown size={16} />
              ) : (
                <BiChevronRight size={16} />
              )}
            </div>
          </div>
          {isOpen && (
            <div className="flex flex-col gap-[1vh] mt-[1vh]">
              {(node.children || []).map((c, i) =>
                renderNode(c, `${key}-${i}`, depth + 1),
              )}
              <div
                className="flex items-center justify-between px-[1.5vw] py-[1vh] rounded-md bg-torus-bg-card cursor-pointer"
                style={{ marginLeft: depth * 16 }}
              >
                <span
                  style={{ fontSize: `${fontSize * 0.7}vw` }}
                  className="font-semibold text-torus-text"
                >
                  {`</${node.xml_root_tag}>`}
                </span>
                <span
                  style={{ fontSize: `${fontSize * 0.7}vw` }}
                  className="text-xs"
                >
                  {node.full_name}
                </span>
              </div>
            </div>
          )}
        </div>
      );
    }

    const hasChildren = !!(node.children && node.children.length > 0);

    if (hasChildren) {
      const isOpen = expanded[key] ?? true;
      return (
        <div key={key} className="flex flex-col gap-[1vh]">
          <div
            className="flex items-center justify-between py-[1vh] px-[.5vw] bg-torus-bg-card rounded-md cursor-pointer"
            style={{ marginLeft: depth * 16, marginRight: 12 }}
            onClick={() => toggle(key)}
          >
            <span
              style={{ fontSize: `${fontSize * 0.7}vw` }}
              className="text-sm text-torus-text"
            >
              {`<${node.xml_tag}>`}
            </span>
            <div className="flex items-center gap-[.5vw]">
              <span
                style={{ fontSize: `${fontSize * 0.7}vw` }}
                className="text-xs text-gray-500"
              >
                {node.name}
              </span>
              {isOpen ? (
                <BiChevronDown
                  size={14}
                  className="text-torus-text-opacity-50"
                />
              ) : (
                <BiChevronRight
                  size={14}
                  className="text-torus-text-opacity-50"
                />
              )}
            </div>
          </div>
          {isOpen &&
            (node.children || []).map((c, i) =>
              renderNode(c, `${key}-${i}`, depth + 1),
            )}
        </div>
      );
    }

    const dotId = `dot-${node.tammsf_id}`;
    const isPending = pendingFromId === dotId;
    const isConnected = directionFilteredConnections.some(
      (c) => c.fromId === dotId,
    );

    const isMappedElsewhere =
      !!node.tammsf_id &&
      !isConnected &&
      (otherProductMappingsByField[node.tammsf_id] || []).some(
        (m: any) => m.direction === direction,
      );

    let dotColorClass = "bg-blue-500 hover:bg-blue-600 hover:scale-125";
    if (isPending) {
      dotColorClass = "bg-orange-500 scale-150 ring-2 ring-orange-300";
    } else if (isConnected) {
      dotColorClass = "bg-blue-600 hover:scale-125";
    } else if (isMappedElsewhere) {
      dotColorClass =
        "bg-amber-500 ring-2 ring-amber-300 hover:bg-amber-600 hover:scale-125";
    }

    return (
      <div key={key} className="flex flex-col gap-[1vh]">
        <div
          className="flex items-center justify-between py-[1vh] px-[.5vw] bg-torus-bg-card rounded-md"
          style={{ marginLeft: depth * 16, marginRight: 12 }}
        >
          <span
            style={{ fontSize: `${fontSize * 0.7}vw` }}
            className="text-sm text-torus-text"
          >
            {`<${node.xml_tag}>`}
          </span>
          <div className="flex gap-[.5vw] items-center">
            <span
              style={{ fontSize: `${fontSize * 0.7}vw` }}
              className="text-xs text-gray-500 mr-[.1vw]"
            >
              {node.name}
            </span>
            <div
              id={dotId}
              onClick={() => handleLeftDotPress(dotId, node)}
              aria-label={`Connect ${node.xml_tag}`}
              title={
                isMappedElsewhere
                  ? "Already mapped in another product — linking here will replace it"
                  : undefined
              }
              className={`w-3 h-3 rounded-full border-2 border-white shadow-md cursor-pointer transition-all outline-none focus:ring-2 focus:ring-blue-400 ${dotColorClass}`}
            />
          </div>
        </div>
      </div>
    );
  };

  // ---------- Right side field renderer ----------
  const renderRightFields = () => {
    const childrenByParent: Record<string, any[]> = {};
    filteredFields.forEach((f: any) => {
      const parentKey = f.parent || "";
      if (!childrenByParent[parentKey]) childrenByParent[parentKey] = [];
      childrenByParent[parentKey].push(f);
    });

    const renderItem = (f: any, depth = 0): React.ReactNode => {
      const dotId = `field-${f.mappingPath}`;
      const isConnected = directionFilteredConnections.some(
        (c) => c.toId === dotId,
      );

      if (f.type === "group") {
        const isOpen = expandedGroups[f.mappingPath] ?? true;
        const children = childrenByParent[f.mappingPath] || [];
        return (
          <div key={`group-${f.mappingPath}`}>
            <div
              className="flex items-center justify-between px-[.8vw] py-[.8vh] my-[.5vh] rounded-md bg-torus-bg border border-torus-text-opacity-15 select-none"
              style={{ marginLeft: 12 + depth * 16 }}
            >
              <div className="flex items-center gap-[.5vw]">
                <Button
                  id={dotId}
                  onPress={() => handleRightDotPress(dotId, f.mappingPath)}
                  aria-label={`Connect to group ${f.key}`}
                  className={`w-3 h-3 rounded-full border-2 border-white shadow-md cursor-pointer transition-all outline-none focus:ring-2 focus:ring-blue-400 flex-shrink-0 ${
                    pendingFromId
                      ? "bg-green-500 hover:scale-150 ring-2 ring-green-300 animate-pulse"
                      : isConnected
                        ? "bg-blue-600"
                        : "bg-blue-500 hover:bg-blue-600 hover:scale-125"
                  }`}
                />
                <span
                  style={{ fontSize: `${fontSize * 0.8}vw` }}
                  className="text-sm font-semibold text-torus-text"
                >
                  {f.key}
                </span>
              </div>
              <div
                className="flex items-center gap-[.5vw] cursor-pointer"
                onClick={() => toggleGroup(f.mappingPath)}
              >
                <span
                  style={{ fontSize: `${fontSize * 0.7}vw` }}
                  className="text-xs text-gray-400"
                >
                  group
                </span>
                {isOpen ? (
                  <BiChevronDown
                    size={16}
                    className="text-torus-text-opacity-50"
                  />
                ) : (
                  <BiChevronRight
                    size={16}
                    className="text-torus-text-opacity-50"
                  />
                )}
              </div>
            </div>
            {isOpen && children.length > 0 && (
              <div className="flex flex-col gap-[0.5vh]">
                {children.map((child: any) => renderItem(child, depth + 1))}
              </div>
            )}
          </div>
        );
      }

      const displayLabel =
        f.arrayIndex !== undefined ? `${f.key} [${f.arrayIndex}]` : f.key;

      return (
        <div
          key={`${f.mappingPath}`}
          className="flex items-center justify-between px-[1vw] py-[.8vh] my-[.5vh] rounded-md bg-torus-bg border border-torus-text-opacity-15"
          style={{ marginLeft: 12 + depth * 16 }}
        >
          <div className="flex items-center">
            <Button
              id={dotId}
              onPress={() => handleRightDotPress(dotId, f.mappingPath)}
              aria-label={`Connect to ${f.key}`}
              className={`w-3 h-3 rounded-full border-2 border-white shadow-md cursor-pointer transition-all outline-none focus:ring-2 focus:ring-blue-400 ${
                pendingFromId
                  ? "bg-green-500 hover:scale-150 ring-2 ring-green-300 animate-pulse"
                  : isConnected
                    ? "bg-blue-600"
                    : "bg-blue-500 hover:bg-blue-600 hover:scale-125"
              }`}
            />
            <span
              style={{ fontSize: `${fontSize * 0.7}vw` }}
              className="text-sm ml-[.5vw] text-torus-text"
            >
              {displayLabel}
            </span>
          </div>
          <span
            style={{ fontSize: `${fontSize * 0.7}vw` }}
            className="text-sm text-gray-500"
          >
            {String(f.value)}
          </span>
        </div>
      );
    };

    const topLevel = childrenByParent[""] || [];
    const allRendered = new Set<string>();
    const result: React.ReactNode[] = [];

    topLevel.forEach((f: any) => {
      allRendered.add(f.mappingPath);
      result.push(renderItem(f, 0));
      const markDescendants = (parentPath: string) => {
        (childrenByParent[parentPath] || []).forEach((c: any) => {
          allRendered.add(c.mappingPath);
          markDescendants(c.mappingPath);
        });
      };
      markDescendants(f.mappingPath);
    });

    filteredFields.forEach((f: any) => {
      if (!allRendered.has(f.mappingPath)) {
        result.push(renderItem(f, 0));
      }
    });

    return result;
  };

  return (
    <div className="w-full h-full px-[1vw] py-[1.5vh]">
      {/* Header */}
      <div className="flex items-center gap-[.5vw] mb-[4vh]">
        <Button
          onPress={handleBack}
          aria-label="Back"
          className="p-[.7vw] bg-torus-bg-card rounded-full cursor-pointer outline-none"
        >
          <ArrowBackward height="1vw" width="1vw" fill="var(--torus-text)" />
        </Button>
        <h1 style={{ fontSize: `${fontSize * 1}vw` }} className="font-bold">
          Product
        </h1>
        <div
          style={{ fontSize: `${fontSize * 0.8}vw` }}
          className="w-5/8 flex font-semibold items-center justify-center gap-2 text-torus-text text-[0.8vw]"
        >
          Inward{" "}
          <SwitchComponent
            isSelected={direction === "OUTWARD"}
            onChange={() =>
              setDirection((d) => (d === "INWARD" ? "OUTWARD" : "INWARD"))
            }
          />
          Outward
        </div>
        {pendingFromId && (
          <span className="ml-4 text-xs text-orange-600 bg-orange-50 px-[.8vw] py-[.5vh] rounded-full animate-pulse">
            {pendingUpdateConnId
              ? "Click a new field on the right to update this link (Esc to cancel)"
              : "Click a field on the right to link (Esc to cancel)"}
          </span>
        )}
      </div>

      <div ref={containerRef} className="relative grid grid-cols-2">
        {/* Left */}
        <div className="w-[25vw] h-full border border-torus-text-opacity-15 rounded-lg p-[1vw] bg-torus-bg-card shadow-sm">
          <h2
            style={{ fontSize: `${fontSize * 0.9}vw` }}
            className="font-semibold text-torus-text mb-[1vh]"
          >
            Schema
          </h2>
          <div className="flex flex-col gap-[1vw]">
            <SearchField className="flex items-center gap-2 bg-torus-bg border border-torus-border-line rounded-md px-3 py-[0.4vw] w-[23vw] min-w-[20vw]">
              <SearchIcon
                fill="var(--torus-text-opacity-50)"
                height=".8vw"
                width=".8vw"
              />
              <Input
                placeholder="Search"
                className="bg-torus-bg outline-none w-full text-torus-text text-torus-md placeholder:text-torus-text-opacity-50"
                value={searchTermForSchema}
                onChange={(e) => setSearchTermForSchema(e.target.value)}
                style={{ fontSize: `${fontSize * 0.8}vw` }}
              />
            </SearchField>
            <div
              style={{ height: "68vh" }}
              className="w-full bg-torus-bg overflow-y-auto rounded-lg"
            >
              {renderNode(xmlData, "root")}
            </div>
          </div>
        </div>

        {/* Right */}
        <div className="border border-torus-text-opacity-15 rounded-lg px-[1vw] py-[1vh] ml-[5vw] bg-torus-bg-card shadow-sm">
          <div className="flex items-center justify-between mb-[1.5vh]">
            <h2
              style={{ fontSize: `${fontSize * 0.9}vw` }}
              className="font-semibold text-torus-text"
            >
              Field
            </h2>
            <div className="flex items-center gap-[.5vw]">
              <SearchableDropdown
                selected={selectedproductSchema}
                setSelected={(keys: any) => setSelectedProductSchema(keys)}
                selectionMode="single"
                data={
                  productDataList?.data?.map((item: any) => ({
                    key: item.schema_name,
                    label: item.schema_name,
                  })) || []
                }
                isLoading={productDataListLoading}
                search={searchForDropDownProductData}
                setSearch={setSearchForDropDownProductData}
                placeholder="Select Field"
                classNames={{
                  buttonClassName:
                    "text-torus-text bg-torus-bg border-torus-border py-[.7vh]",
                }}
                fontStyle="w-[15vw] text-torus-md flex justify-between px-[.6vw] gap-[.5vw] items-center whitespace-nowrap font-medium text-torus-text"
              />
            </div>
          </div>
          <div className="mb-[1vh]">
            <SearchField className="flex items-center gap-[.4vw] bg-torus-bg border border-torus-border-line rounded-md px-3 py-[0.4vw] max-w-[36vw]">
              <SearchIcon
                fill="var(--torus-text-opacity-50)"
                height=".8vw"
                width=".8vw"
              />
              <Input
                placeholder="Search"
                className="bg-torus-bg outline-none w-full text-torus-text text-torus-md placeholder:text-torus-text-opacity-50"
                value={searchTermForProductData}
                onChange={(e) => setSearchTermForProductData(e.target.value)}
                style={{ fontSize: `${fontSize * 0.7}vw` }}
              />
            </SearchField>
          </div>
          <div className="flex flex-col gap-[0.5vh] h-[68vh] overflow-y-auto">
            {renderRightFields()}
          </div>
        </div>

        {/* SVG overlay */}
        <svg
          className="absolute inset-0"
          style={{ width: "100%", height: "100%", pointerEvents: "none" }}
        >
          {visibleLines.map((l) => {
            const isPendingUpdate = pendingUpdateConnId === l.id;
            return (
              <g key={l.id}>
                <path
                  d={l.d}
                  stroke="transparent"
                  strokeWidth="12"
                  fill="none"
                  style={{ pointerEvents: "stroke", cursor: "pointer" }}
                  onMouseEnter={() => setHoveredLineId(l.id)}
                  onMouseLeave={() => setHoveredLineId(null)}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleLineClickForUpdate(l.id);
                  }}
                />
                <path
                  d={l.d}
                  stroke={
                    isPendingUpdate
                      ? "#f97316"
                      : hoveredLineId === l.id
                        ? "#ef4444"
                        : "#2563eb"
                  }
                  strokeWidth={
                    isPendingUpdate || hoveredLineId === l.id ? "3" : "2"
                  }
                  strokeDasharray={isPendingUpdate ? "5,5" : undefined}
                  fill="none"
                  style={{ pointerEvents: "none" }}
                />
                {hoveredLineId === l.id &&
                  !isPendingUpdate &&
                  (() => {
                    const match = l.d.match(
                      /M ([\d.]+) ([\d.]+) C [\d.]+ [\d.]+, [\d.]+ [\d.]+, ([\d.]+) ([\d.]+)/,
                    );
                    if (!match) return null;
                    const mx =
                      (parseFloat(match[1]) + parseFloat(match[3])) / 2;
                    const my =
                      (parseFloat(match[2]) + parseFloat(match[4])) / 2;
                    return (
                      <g
                        style={{ pointerEvents: "all", cursor: "pointer" }}
                        onMouseEnter={() => setHoveredLineId(l.id)}
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteConnection(l.id);
                        }}
                      >
                        <circle cx={mx} cy={my} r="10" fill="#ef4444" />
                        <text
                          x={mx}
                          y={my + 4}
                          textAnchor="middle"
                          fill="white"
                          fontSize="14"
                          fontWeight="bold"
                          style={{ pointerEvents: "none" }}
                        >
                          ×
                        </text>
                      </g>
                    );
                  })()}
              </g>
            );
          })}
          {tempLine && (
            <path
              d={tempLine}
              stroke="#f97316"
              strokeWidth="2"
              strokeDasharray="5,5"
              fill="none"
            />
          )}
        </svg>
      </div>
    </div>
  );
}
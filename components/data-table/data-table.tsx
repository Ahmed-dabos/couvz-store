"use client";

import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  type UniqueIdentifier,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  type ColumnDef,
  type ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getSortedRowModel,
  type Row,
  type SortingState,
  type Table as TanStackTable,
  useReactTable,
  type VisibilityState,
} from "@tanstack/react-table";
import { useEffect, useId, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { DataTablePagination } from "./data-table-pagination";

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  count: number;
  page: number;
  ITEMS_PER_PAGE: number;
  className?: string;
  children?: React.ReactNode;
  table?: TanStackTable<TData>;
  /** Key on each row to use as id (e.g. "id"). Server components can pass this instead of getRowId. */
  getRowIdKey?: string;
  getRowId?: (row: TData) => string;
  onReorder?: (reorderedData: TData[]) => void;
}

function DraggableTableRow<TData, TValue>({
  row,
  columns,
  getRowId,
}: {
  row: Row<TData>;
  columns: ColumnDef<TData, TValue>[];
  getRowId: (row: TData) => string;
}) {
  const id = getRowId(row.original);
  const { transform, transition, setNodeRef, isDragging } = useSortable({
    id,
  });

  return (
    <TableRow
      className={cn(
        "relative z-0 transition-[transform,box-shadow]",
        isDragging && "z-10 opacity-80"
      )}
      data-dragging={isDragging}
      data-state={row.getIsSelected() && "selected"}
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
    >
      {row.getVisibleCells().map((cell) => (
        <TableCell key={cell.id}>
          {flexRender(cell.column.columnDef.cell, cell.getContext())}
        </TableCell>
      ))}
    </TableRow>
  );
}

const defaultGetRowId = (row: unknown) =>
  String((row as { id?: string })?.id ?? "");
const defaultOnReorder = () => {};

export function DataTable<TData, TValue>({
  columns,
  data,
  count,
  page,
  ITEMS_PER_PAGE,
  className,
  children,
  table: externalTable,
  getRowIdKey,
  getRowId: getRowIdProp,
  onReorder: onReorderProp,
}: DataTableProps<TData, TValue>) {
  const getRowId = useMemo(() => {
    if (getRowIdKey !== undefined && getRowIdKey !== "") {
      return (row: TData) =>
        String((row as Record<string, unknown>)[getRowIdKey] ?? "");
    }
    return (getRowIdProp ?? defaultGetRowId) as (row: TData) => string;
  }, [getRowIdKey, getRowIdProp]);
  const onReorder =
    onReorderProp ?? (defaultOnReorder as (data: TData[]) => void);

  const [optimisticData, setOptimisticData] = useState<TData[]>(
    () => data ?? []
  );
  useEffect(() => {
    setOptimisticData(data ?? []);
  }, [data]);

  const [rowSelection, setRowSelection] = useState({});
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [sorting, setSorting] = useState<SortingState>([]);

  const dndId = useId();
  const sensors = useSensors(
    useSensor(MouseSensor, {}),
    useSensor(TouchSensor, {}),
    useSensor(KeyboardSensor, {})
  );

  const internalTable = useReactTable({
    data: optimisticData,
    columns,
    state: {
      sorting,
      columnVisibility,
      rowSelection,
      columnFilters,
      pagination: {
        pageIndex: page - 1,
        pageSize: ITEMS_PER_PAGE,
      },
    },
    getRowId: (row) => getRowId(row),
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
  });

  const table = externalTable ?? internalTable;

  const dataIds = useMemo<UniqueIdentifier[]>(
    () => optimisticData.map((row) => getRowId(row)),
    [optimisticData, getRowId]
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (active && over && active.id !== over.id) {
      const oldIndex = dataIds.indexOf(active.id);
      const newIndex = dataIds.indexOf(over.id);
      if (oldIndex !== -1 && newIndex !== -1) {
        const previousOrder = [...optimisticData];
        const newOrder = arrayMove(previousOrder, oldIndex, newIndex);
        setOptimisticData(newOrder);
        const promise = Promise.resolve(onReorder(newOrder));
        toast.promise(promise, {
          loading: "Reordering...",
          success: "Order updated",
          error: "Failed to update order",
        });
        promise.catch(() => {
          setOptimisticData(previousOrder);
        });
      }
    }
  };

  return (
    <div className="border border-border rounded-xl overflow-y-hidden pt-5 px-4 space-y-4">
      {children}
      <div
        className={cn(
          "overflow-x-auto bg-white overflow-hidden pb-5 -mx-4",
          "[&_th]:font-medium [&_th]:px-5 [&_th]:py-4.5 [&_th]:text-md [&_th:last-child]:text-right",
          "[&_thead_th]:bg-slate-100 [&_thead_th]:text-slate-700",
          "[&_td]:px-5 [&_td]:py-4 [&_td:last-child]:text-right",
          "[&_tr]:border-b [&_tr]:border-border [&_tbody_tr:hover]:bg-muted/40",
          className
        )}
      >
        <DndContext
          collisionDetection={closestCenter}
          id={dndId}
          modifiers={[restrictToVerticalAxis]}
          onDragEnd={handleDragEnd}
          sensors={sensors}
        >
          <Table className="w-full">
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows?.length ? (
                <SortableContext
                  items={dataIds}
                  strategy={verticalListSortingStrategy}
                >
                  {table.getRowModel().rows.map((row) => (
                    <DraggableTableRow
                      columns={columns}
                      getRowId={getRowId}
                      key={row.id}
                      row={row}
                    />
                  ))}
                </SortableContext>
              ) : (
                <TableRow>
                  <TableCell className="" colSpan={columns.length}>
                    <div className="text-center h-10 items-center justify-center flex text-muted-foreground">
                      No results...
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </DndContext>
        <DataTablePagination
          itemsPerPage={ITEMS_PER_PAGE}
          table={table}
          totalItems={count || 0}
        />
      </div>
    </div>
  );
}

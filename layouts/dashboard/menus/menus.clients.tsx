"use client";

import {
  DragDropContext,
  Draggable,
  Droppable,
  type DropResult,
} from "@hello-pangea/dnd";
import {
  ArrowDown01Icon,
  ArrowDownRight01Icon,
  ArrowRight01Icon,
  Delete02Icon,
  DragDropVerticalIcon,
  PencilEdit02Icon,
  PlusSignCircleIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { DialogWrapper } from "@/components/wrappers/dialog-wrapper";
import useConfirmDialog from "@/hooks/use-confirmation-dialog";
import { MenuLinkForm } from "./menu-form";
import {
  deleteMenuItem,
  toggleMenuItemVisibility,
  updateMenusOrder,
} from "./menus.server";
import type { MenuItem, MenuType } from "./menus.types";

function getVisibleFlattened(
  items: MenuItem[],
  collapsedIds: Set<string>
): MenuItem[] {
  const result: MenuItem[] = [];
  function traverse(item: MenuItem) {
    result.push(item);
    if (!collapsedIds.has(item.id) && item.children?.length) {
      item.children.forEach(traverse);
    }
  }
  items.forEach(traverse);
  return result;
}

export function MenuDialogWrapper({
  menuType,
  menuId,
}: {
  menuType: MenuType;
  menuId: string;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <DialogWrapper
      onOpenChange={setIsOpen}
      open={isOpen}
      title="Add Menu Item"
      trigger={
        <Button>
          Add Menu Item
          <HugeiconsIcon
            className="size-4"
            icon={PlusSignCircleIcon}
            strokeWidth={2}
          />
        </Button>
      }
    >
      <MenuLinkForm
        menuId={menuId}
        menuType={menuType}
        onClose={() => setIsOpen(false)}
      />
    </DialogWrapper>
  );
}

export function MenusList({
  menuType,
  initialMenus,
  menuId,
}: {
  menuType: MenuType;
  initialMenus: MenuItem[];
  menuId: string;
}) {
  const [menus, setMenus] = useState(initialMenus);
  const [isSaving, setIsSaving] = useState(false);
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(
    () => new Set()
  );

  const flattenedMenus = getVisibleFlattened(menus, collapsedIds);

  const toggleExpanded = (id: string) => {
    setCollapsedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const onDragEnd = async (result: DropResult) => {
    if (!result.destination) return;
    if (result.source.index === result.destination.index) return;

    // Ensure destination exists before referencing its index property
    if (!result.destination) return;

    const sourceItem = flattenedMenus[result.source.index];
    if (!sourceItem) return;
    const destItem = flattenedMenus[result.destination.index];
    if (!destItem) return;

    // Phase 1 restriction: only reorder within the same parentId (same level)
    const sourceParentId = sourceItem.parentId ?? null;
    const destParentId = destItem.parentId ?? null;
    if (sourceParentId !== destParentId) {
      return;
    }

    const items = [...flattenedMenus];
    const [moved] = items.splice(result.source.index, 1);
    if (!moved) return;
    items.splice(result.destination.index, 0, moved);

    // Compute the affected sibling list for updates and optimistic reorder.
    const siblingIds =
      sourceParentId === null
        ? items.filter((m) => (m.parentId ?? null) === null).map((m) => m.id)
        : items.filter((m) => m.parentId === sourceParentId).map((m) => m.id);

    const updates = siblingIds.map((id, order) => ({ id, order }));

    // Optimistic UI update MUST reorder the arrays we actually render, not just `order`.
    setMenus((prev) => {
      if (sourceParentId === null) {
        const byId = new Map(prev.map((m) => [m.id, m]));
        return siblingIds
          .map((id, order) => {
            const item = byId.get(id);
            return item ? { ...item, order } : null;
          })
          .filter(Boolean) as MenuItem[];
      }

      return prev.map((root) => {
        if (root.id !== sourceParentId) return root;
        const children = root.children ?? [];
        const byId = new Map(children.map((c) => [c.id, c]));
        const nextChildren = siblingIds
          .map((id, order) => {
            const child = byId.get(id);
            return child ? { ...child, order } : null;
          })
          .filter(Boolean) as MenuItem[];
        return { ...root, children: nextChildren };
      });
    });

    setIsSaving(true);
    const promise = updateMenusOrder(updates, menuType);

    toast.promise(promise, {
      loading: "Update order loading",
      success: "Update order success",
      error: (e) => (e instanceof Error ? e.message : "Update order error"),
    });

    await promise.finally(() => setIsSaving(false));
  };

  useEffect(() => {
    setMenus(initialMenus);
  }, [initialMenus]);

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <Droppable droppableId={`${menuType}-menus`}>
        {(provided) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className="space-y-2"
          >
            {flattenedMenus.map((menu, index) => (
              <Draggable draggableId={menu.id} index={index} key={menu.id}>
                {(dragProvided, dragSnapshot) => (
                  <RecursiveMenuItem
                    isExpanded={!collapsedIds.has(menu.id)}
                    isSaving={isSaving}
                    level={menu.parentId ? 1 : 0}
                    menu={menu}
                    menuId={menuId}
                    menuType={menuType}
                    onToggleExpand={toggleExpanded}
                    provided={dragProvided}
                    snapshot={dragSnapshot}
                  />
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </DragDropContext>
  );
}

function RecursiveMenuItem({
  menu,
  level,
  menuType,
  menuId,
  provided,
  snapshot,
  isSaving,
  isExpanded,
  onToggleExpand,
}: {
  menu: MenuItem;
  level: number;
  menuType: MenuType;
  menuId: string;
  provided: any;
  snapshot: any;
  isSaving: boolean;
  isExpanded: boolean;
  onToggleExpand: (id: string) => void;
}) {
  const hasChildren = menu.children && menu.children.length > 0;

  return (
    <div
      ref={provided.innerRef}
      {...provided.draggableProps}
      className={`
        flex items-center gap-2.5 px-4 py-2.5 rounded-xl border
        transition-shadow
        ${
          snapshot.isDragging
            ? "shadow-lg border-primary-200"
            : "border-slate-200 hover:border-slate-300"
        }
        ${isSaving ? "opacity-70 pointer-events-none" : ""}
      `}
      style={{
        ...provided.draggableProps.style,
        marginInlineStart: `${level * 56}px`,
      }}
    >
      {hasChildren && level === 0 && (
        <button
          aria-label={isExpanded ? "Collapse" : "Expand"}
          className="text-slate-400 hover:text-slate-600 p-0.5"
          onClick={() => onToggleExpand(menu.id)}
          type="button"
        >
          {isExpanded ? (
            <HugeiconsIcon
              className="size-4"
              icon={ArrowDown01Icon}
              strokeWidth={2}
            />
          ) : (
            <HugeiconsIcon
              className="size-4"
              icon={ArrowRight01Icon}
              strokeWidth={2}
            />
          )}
        </button>
      )}
      <div
        {...provided.dragHandleProps}
        aria-label="Drag to reorder"
        className="cursor-grab active:cursor-grabbing text-slate-400 hover:text-slate-600"
      >
        <HugeiconsIcon
          className="size-5"
          icon={DragDropVerticalIcon}
          strokeWidth={2}
        />
      </div>
      <MenuItemDetails
        isChild={level > 0}
        menu={menu}
        menuId={menuId}
        menuType={menuType}
      />
    </div>
  );
}

function MenuItemDetails({
  menuType,
  menu,
  menuId,
  isChild = false,
}: {
  menuType: MenuType;
  menu: MenuItem;
  menuId: string;
  isChild?: boolean;
}) {
  const { openDialog } = useConfirmDialog();

  const [isOpenModal, setIsOpenModal] = useState(false);
  const [isOpenAddChildModal, setIsOpenAddChildModal] = useState(false);

  function handleToggleVisibility() {
    openDialog({
      title: menu.isVisible ? "Disable Menu Item" : "Enable Menu Item",
      description: menu.isVisible
        ? "Enable menu item description"
        : "Disable menu item description",
      // variant: menu.isVisible ? "warning" : "default",
      confirm: menu.isVisible ? "Disable Menu Item" : "Enable Menu Item",
      onConfirm: async () =>
        await toggleMenuItemVisibility(menu.id, !menu.isVisible, menuType),
      toastMessages: {
        loading: menu.isVisible
          ? "Disable menu item loading"
          : "Enable menu item loading",
        success: menu.isVisible
          ? "Disable menu item success"
          : "Enable menu item success",
        error: menu.isVisible
          ? "Disable menu item error"
          : "Enable menu item error",
      },
    });
  }

  function handleDelete() {
    openDialog({
      title: "Delete Menu Item",
      description: "Delete menu item description",
      variant: "destructive",
      confirm: "Delete Menu Item",
      onConfirm: async () => await deleteMenuItem(menu.id, menuType),
      toastMessages: {
        loading: "Delete menu item loading",
        success: "Delete menu item success",
        error: "Delete menu item failed",
      },
    });
  }

  return (
    <div className="w-full flex items-center justify-between">
      <div className="flex items-center gap-2">
        {isChild && (
          <HugeiconsIcon
            className="size-4 rtl:rotate-y-180 text-slate-400"
            icon={ArrowDownRight01Icon}
            strokeWidth={2}
          />
        )}
        <p className="text-sm font-medium text-slate-900">{menu.name}</p>
      </div>
      <div className="flex items-center gap-1.5">
        {menuType === "header" && !isChild && (
          <DialogWrapper
            className="sm:max-w-2xl"
            onOpenChange={setIsOpenAddChildModal}
            open={isOpenAddChildModal}
            title="Add Child Menu Item"
            trigger={
              <Button
                className=" hover:text-primary hover:bg-primary-50"
                title="Add Child Menu Item"
                variant="ghost"
              >
                <HugeiconsIcon
                  className="size-4"
                  icon={PlusSignCircleIcon}
                  strokeWidth={2}
                />
                Add Child Menu Item
              </Button>
            }
          >
            <MenuLinkForm
              initialValues={{
                parentId: menu.id,
                isVisible: true,
                newTab: false,
              }}
              menuId={menuId}
              menuType={menuType}
              onClose={() => setIsOpenAddChildModal(false)}
            />
          </DialogWrapper>
        )}
        <Switch
          checked={menu.isVisible}
          onCheckedChange={handleToggleVisibility}
        />

        <DialogWrapper
          className="sm:max-w-2xl"
          onOpenChange={setIsOpenModal}
          open={isOpenModal}
          title="Edit Menu Item"
          trigger={
            <Button size="icon" variant="ghost">
              <HugeiconsIcon
                className="size-4"
                icon={PencilEdit02Icon}
                strokeWidth={2}
              />
            </Button>
          }
        >
          <MenuLinkForm
            initialValues={{
              ...menu,
              parentId: menu.parentId ?? "",
            }}
            menuId={menuId}
            menuType={menuType}
            onClose={() => setIsOpenModal(false)}
          />
        </DialogWrapper>

        <Button
          className="hover:bg-destructive/10"
          onClick={handleDelete}
          size="icon"
          variant="ghost"
        >
          <HugeiconsIcon
            className="size-4 text-destructive"
            icon={Delete02Icon}
            strokeWidth={2}
          />
        </Button>
      </div>
    </div>
  );
}

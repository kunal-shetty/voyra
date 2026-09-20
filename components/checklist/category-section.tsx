"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { CategoryIcon } from "./category-icon";
import { ItemRow } from "./item-row";
import type { CategoryGroup } from "@/lib/trips";
import { cn } from "@/lib/utils";

interface Props {
  group: CategoryGroup;
  onToggleItem: (itemId: string) => void;
  defaultOpen?: boolean;
}

/** Collapsible category block with a per-category completion count. */
export function CategorySection({ group, onToggleItem, defaultOpen = true }: Props) {
  const [open, setOpen] = useState(defaultOpen);
  const complete = group.packed === group.total && group.total > 0;

  return (
    <section className="glass overflow-hidden rounded-3xl">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="focus-ring flex w-full items-center gap-3 px-4 py-3.5 text-left"
      >
        <span
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl"
          style={{ backgroundColor: `${group.color}22` }}
        >
          <CategoryIcon name={group.icon} size={16} className="text-white" />
        </span>

        <span className="flex-1">
          <span className="block text-sm font-semibold text-white">
            {group.label}
          </span>
        </span>

        <span
          className={cn(
            "text-xs font-semibold tabular-nums",
            complete ? "text-mint-400" : "text-white/40",
          )}
        >
          {group.packed}/{group.total}
        </span>

        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="text-white/40"
        >
          <ChevronDown size={17} />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <ul className="flex flex-col gap-0.5 px-2 pb-2">
              {group.items.map((item) => (
                <ItemRow
                  key={item.id}
                  item={item}
                  onToggle={() => onToggleItem(item.id)}
                />
              ))}
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}

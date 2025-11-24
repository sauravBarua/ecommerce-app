"use client";

import * as React from "react";
import { Check, ChevronDown, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface MultipleSelectChipProps {
  allCategories: Array<{ id: string; title: string; name?: string }>;
  selectedIds: string[];
  setSelectedIds: (ids: string[]) => void;
  placeholder?: string;
  className?: string;
}

export default function CategorySelectChip({
  allCategories,
  setSelectedIds,
  selectedIds,
  placeholder = "Select categories...",
  className,
}: MultipleSelectChipProps) {
  const [open, setOpen] = React.useState(false);

  const handleSelect = (categoryId: string) => {
    const isSelected = selectedIds.includes(categoryId);
    if (isSelected) {
      setSelectedIds(selectedIds.filter((id) => id !== categoryId));
    } else {
      setSelectedIds([...selectedIds, categoryId]);
    }
  };

  const handleRemove = (categoryId: string) => {
    setSelectedIds(selectedIds.filter((id) => id !== categoryId));
  };

  const getSelectedCategories = () => {
    return selectedIds
      .map((id) => allCategories.find((cat) => cat.id === id))
      .filter(Boolean);
  };

  return (
    <div className={cn("w-full", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between h-auto min-h-[2.5rem] p-2"
          >
            <div className="flex flex-wrap gap-1 flex-1">
              {selectedIds.length === 0 ? (
                <span className="text-muted-foreground">{placeholder}</span>
              ) : (
                getSelectedCategories().map((category) => (
                  <Badge
                    key={category?.id}
                    variant="secondary"
                    className="mr-1 mb-1"
                  >
                    {category?.title || category?.name}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="ml-1 h-auto p-0 text-muted-foreground hover:text-foreground"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemove(category?.id || "");
                      }}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </Badge>
                ))
              )}
            </div>
            <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0" align="start">
          <Command>
            <CommandInput placeholder="Search categories..." />
            <CommandEmpty>No categories found.</CommandEmpty>
            <CommandGroup className="max-h-64 overflow-auto">
              {allCategories?.map((category) => (
                <CommandItem
                  key={category.id}
                  value={category.title || category.name}
                  onSelect={() => handleSelect(category.id)}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      selectedIds.includes(category.id)
                        ? "opacity-100"
                        : "opacity-0"
                    )}
                  />
                  {category.title || category.name}
                </CommandItem>
              ))}
            </CommandGroup>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}

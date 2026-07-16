"use client";

import * as React from "react";
import { Check, ChevronsUpDown, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export interface SearchableSelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface SearchableSelectProps {
  options: SearchableSelectOption[];
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  isLoading?: boolean;
  className?: string;
  disabled?: boolean;
}

export function SearchableSelect({
  options = [],
  value,
  onValueChange,
  placeholder = "Select option...",
  searchPlaceholder = "Search...",
  emptyText = "No options found.",
  isLoading = false,
  className,
  disabled = false,
}: SearchableSelectProps) {
  const [open, setOpen] = React.useState(false);

  const selectedOption = React.useMemo(() => {
    return options.find((opt) => opt.value === value);
  }, [options, value]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        disabled={disabled || isLoading}
        className={cn(
          "w-full flex items-center justify-between rounded-xl border border-border/40 bg-background/50 text-xs font-medium cursor-pointer shadow-sm text-left px-3.5 py-3 hover:bg-background/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed select-none outline-none",
          className
        )}
      >
        <span className="truncate">
          {isLoading ? (
            <span className="flex items-center gap-2 text-muted-foreground/60">
              <Loader2 className="h-3 w-3 animate-spin" /> Loading options...
            </span>
          ) : selectedOption ? (
            selectedOption.label
          ) : (
            <span className="text-muted-foreground">{placeholder}</span>
          )}
        </span>
        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
      </PopoverTrigger>

      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0 rounded-2xl border-border/40 bg-card/95 backdrop-blur-xl shadow-2xl overflow-hidden z-[9999]">
        <Command className="bg-transparent border-0 select-none">
          <CommandInput
            placeholder={searchPlaceholder}
            className="text-xs border-0 border-b border-border/10 focus-visible:ring-0 rounded-none bg-transparent"
          />
          <CommandList className="max-h-[220px] overflow-y-auto">
            {isLoading ? (
              <div className="flex items-center justify-center py-6 text-xs text-muted-foreground">
                <Loader2 className="mr-2 h-4.5 w-4.5 animate-spin text-violet-500" />
                Loading...
              </div>
            ) : (
              <>
                <CommandEmpty className="py-6 text-center text-xs text-muted-foreground italic">
                  {emptyText}
                </CommandEmpty>
                <CommandGroup>
                  {options.map((option) => (
                    <CommandItem
                      key={option.value}
                      value={option.label}
                      disabled={option.disabled}
                      onSelect={() => {
                        onValueChange(option.value);
                        setOpen(false);
                      }}
                      className="text-xs py-2 px-3 rounded-lg flex items-center justify-between hover:bg-muted/10 data-[selected=true]:bg-violet-600/10 data-[selected=true]:text-violet-500 cursor-pointer"
                    >
                      <span className="truncate">{option.label}</span>
                      <Check
                        className={cn(
                          "ml-2 h-3.5 w-3.5 shrink-0 transition-opacity",
                          value === option.value ? "opacity-100" : "opacity-0"
                        )}
                      />
                    </CommandItem>
                  ))}
                </CommandGroup>
              </>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

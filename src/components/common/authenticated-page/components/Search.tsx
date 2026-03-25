import { useFrappeGetCall } from "frappe-react-hooks";
import { GLOBAL_SEARCH } from "@/consts/methods.consts.ts";
import { GLOBAL_SEARCH_TAGS } from "@/consts/tag.consts";
import { useNavigate } from "react-router-dom";
import _ from "lodash";
import React, { useEffect, useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Check } from "lucide-react";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from "@/components/ui/command.tsx";
import { cn } from "@/lib/utils.ts";
import { DropdownOption } from "@/components/common/form-components/types/forms.types.ts";

export function Search() {
    const navigate = useNavigate()
    const [open, setOpen] = useState(false)
    const [value, setValue] = useState<DropdownOption>({ label: "", value: "" })
    const [onChangeValue, setOnchangeValue] = useState<string>("")

    const { data } = useFrappeGetCall(GLOBAL_SEARCH.GET_LIST, {}, GLOBAL_SEARCH_TAGS.GET_LIST)

    const optionList: Array<any> = _.get(data, "message", [])

    useEffect(() => {
        if (value.value) {
            navigate(value.value)
            setTimeout(() => {
                setValue({ label: "", value: "" })
            }, 300)
        }
    }, [value.value]);

    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Enter') {
            navigate(`/app/global-search/${onChangeValue}`)
            setValue({ label: "", value: "" })
            setOpen(false)
        }
    };

    return (
        <div className="w-[250px] lg:w-[300px]">
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={open}
                        className="w-full justify-between"
                    >
                        {value.value
                            ? optionList.find((item) => item.value === value.value)?.label
                            : "Search"}

                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                    <Command>
                        <CommandInput onValueChange={setOnchangeValue} placeholder="Search..."
                            onKeyDown={handleKeyDown} />
                        <CommandEmpty>Press Enter for advance search</CommandEmpty>
                        <CommandGroup>
                            {optionList.map((line) => (
                                <CommandItem className="cursor-pointer"
                                    key={line.value}
                                    value={line.value}
                                    onSelect={(currentValue) => {
                                        setValue({ label: currentValue, value: line.value })
                                        setOpen(false)
                                    }}
                                    onKeyDown={handleKeyDown}
                                >
                                    <Check
                                        className={cn(
                                            "mr-2 h-4 w-4",
                                            value === line.value ? "opacity-100" : "opacity-0"
                                        )}
                                    />
                                    {line.label}
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </Command>
                </PopoverContent>
            </Popover>
        </div>
    )
}

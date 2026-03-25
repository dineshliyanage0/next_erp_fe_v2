import { useFormFieldValidation } from '@/components/hooks/useFormFieldValidation';
import { convertHoursToTimeFormat, formatTimeEstimation, generateSuggestions, parseTimeInput, timeToHours } from "@/components/libs/libs";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Label } from '@radix-ui/react-label';
import clsx from 'clsx';
import { FormikProps } from 'formik';
import React, { useEffect, useRef, useState } from 'react';
import { FormHelperText } from './components/FormHelperText';
import { FormRequiredIndicator } from './components/FormRequiredIndicator';

interface SuggestiveTimeEstimationInputProps {
    label?: string;
    name: string;
    isRequired?: boolean;
    isDisabled?: boolean;
    customMessage?: string;
    helperText?: string;
    className?: string;
    formik: FormikProps<any>;
    onChange?: (value: number | null) => void;
}

export const FormTimeEstimation = React.forwardRef<HTMLInputElement, SuggestiveTimeEstimationInputProps>(({
    formik,
    label,
    name,
    isRequired,
    isDisabled,
    customMessage,
    helperText,
    onChange,
    className,
    ...props
}, ref) => {
    const [input, setInput] = useState(() => {
        const initialValue = formik.values[name] || 0;
        return formatTimeEstimation({ days: 0, hours: initialValue, minutes: 0 });
    });
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [selectedIndex, setSelectedIndex] = useState<number>(-1);
    const [isFocused, setIsFocused] = useState(false);
    const { errorMessage, invalidStyles } = useFormFieldValidation({ formik, name, customMessage })

    const inputRef = useRef<HTMLInputElement>(null);
    const dropdownRef = useRef<HTMLUListElement>(null);

    useEffect(() => {
        if (isFocused == true) {
            inputRef.current?.select();
        }

        if (isFocused == false && !input) {
            setInput("0m");
        }
    }, [isFocused]);

    useEffect(() => {
        if (isFocused) return

        const currentValue = formik.values[name] || 0;
        const readable = formatTimeEstimation(convertHoursToTimeFormat(currentValue));
        setInput(readable);
    }, [formik.values[name], isFocused]);

    const handleInputChange = (value: string) => {
        const sanitizedValue = value.replace(/[^0-9hmodwy\s]/gi, '');
        setInput(sanitizedValue);

        if (sanitizedValue.trim() !== "") {
            setSuggestions(generateSuggestions(sanitizedValue));
        } else {
            setSuggestions([]);
        }

        const parsed = parseTimeInput(sanitizedValue);

        if (parsed) {
            const hours = timeToHours(parsed);

            formik.setFieldValue(name, parseFloat((hours || 0).toFixed(2)));
            if (onChange) onChange(parseFloat((hours || 0).toFixed(2)));
        } else {
            formik.setFieldValue(name, 0);
            if (onChange) onChange(0);
        }
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'ArrowDown') {
            event.preventDefault();
            setSelectedIndex((prevIndex) =>
                prevIndex < suggestions.length - 1 ? prevIndex + 1 : 0
            );
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            setSelectedIndex((prevIndex) =>
                prevIndex > 0 ? prevIndex - 1 : suggestions.length - 1
            );
        } else if (event.key === 'Enter') {
            event.preventDefault();
            if (selectedIndex !== -1) {
                selectSuggestion(suggestions[selectedIndex]);
            }
        } else if (event.key === 'Escape') {
            setIsFocused(false);
            setSelectedIndex(-1);
        }
    };

    const selectSuggestion = (suggestion: string) => {
        console.log("🚀 ~ selectSuggestion ~ suggestion:", suggestion)
        handleInputChange(suggestion);
        setSelectedIndex(-1);
        setIsFocused(false);
        inputRef.current?.blur();
    };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                inputRef.current &&
                !inputRef.current.contains(event.target as Node) &&
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target as Node)
            ) {
                setIsFocused(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    return (
        <div className="flex flex-col h-fit">
            {label && (
                <Label className="flex gap-1 text-sm" htmlFor={name}>{label} <FormRequiredIndicator
                    isRequired={isRequired} /></Label>
            )}
            <div className="relative">
                <Input
                    {...props}
                    ref={ref || inputRef}
                    id={name}
                    name={name}
                    type="text"
                    value={input}
                    onChange={(e) => handleInputChange(e.target.value)}
                    onKeyDown={handleKeyDown}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    disabled={isDisabled}
                    autoComplete='off'
                    className={clsx("h-[36px] focus-visible:ring-offset-0", invalidStyles, className)}
                    required={isRequired}
                    aria-invalid={!!(formik.touched[name] && formik.errors[name])}
                    aria-describedby={`${name}-error ${name}-helper`}
                />
                <FormHelperText helperText={helperText} />
                {errorMessage}
                {isFocused && suggestions.length > 0 && (
                    <ul
                        ref={dropdownRef}
                        id="time-suggestions"
                        className="absolute z-10 w-full mt-1 bg-popover text-popover-foreground shadow-md max-h-60 rounded-md py-1 text-sm overflow-auto focus:outline-none"
                        role="listbox"
                    >
                        {suggestions.map((suggestion, index) => (
                            <li
                                key={index}
                                id={`suggestion-${index}`}
                                className={cn(
                                    "cursor-default select-none relative py-2 px-3",
                                    index === selectedIndex
                                        ? "bg-accent text-accent-foreground"
                                        : "text-popover-foreground hover:bg-accent hover:text-accent-foreground"
                                )}
                                role="option"
                                aria-selected={index === selectedIndex}
                                onClick={() => selectSuggestion(suggestion)}
                                onMouseDown={(e) => {
                                    e.preventDefault();
                                    selectSuggestion(suggestion);
                                }}
                            >
                                {suggestion}
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
});

FormTimeEstimation.displayName = "FormTimeEstimation";
(FormTimeEstimation as any).version = "1.0.1";

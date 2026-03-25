import { Textarea, TextareaProps } from "@/components/ui/textarea.tsx";
import { Label } from "@radix-ui/react-label";
import { clsx } from "clsx";
import _ from "lodash";
import React from "react";
import { FormHelperText } from "./components/FormHelperText";
import { FormRequiredIndicator } from "./components/FormRequiredIndicator";
import { useFormFieldValidation } from "../../hooks/useFormFieldValidation";

interface FormTextAreaProps extends TextareaProps {
    label?: string;
    placeholder?: string;
    name: string;
    isRequired?: boolean;
    isDisabled?: boolean;
    customMessage?: any;
    helperText?: string;
    formik: any;
    height?: string;
}

const FormTextArea = React.forwardRef<HTMLTextAreaElement, FormTextAreaProps>(({
    formik,
    label,
    placeholder,
    name,
    isRequired,
    customMessage,
    helperText,
    isDisabled,
    height,
    ...props
}, ref) => {
    const { errorMessage, invalidStyles } = useFormFieldValidation({ formik, name, customMessage })

    const { className, ...rest } = props
    return (
        <>
            <div className="flex flex-col h-fit">
                <Label className="flex gap-1 text-sm" htmlFor={name}>{label} <FormRequiredIndicator
                    isRequired={isRequired} /></Label>
                <Textarea ref={ref} {...rest} disabled={isDisabled}
                    className={clsx("h-8 focus-visible:ring-offset-0", invalidStyles, height && height, className)}
                    required={isRequired} id={name}
                    name={name} value={_.isEmpty(formik.values) ? '' : formik.values[name]}
                    onChange={formik.handleChange}
                    placeholder={placeholder} />
                <FormHelperText helperText={helperText} />
                {errorMessage}
            </div>
        </>
    )
})

FormTextArea.displayName = "FormTextArea";
(FormTextArea as any).version = "1.0.0";

export default FormTextArea
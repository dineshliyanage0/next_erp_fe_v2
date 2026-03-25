import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import React, { ReactElement } from "react";
import { clsx } from "clsx";

interface IAlertDialogProps {
    isOpen: boolean;
    setOpen: (isOpen: boolean) => void;
    label: string;
    title: string;
    description?: string | ReactElement;
    primaryButtonText?: string;
    action: () => any;
    primaryButtonColorSchema?: string;
    cancelButtonColorSchema?: string;
    alertActionTrigger?: boolean;
}

const AlertDialogModal: React.FC<IAlertDialogProps> = ({
    label,
    title,
    description,
    isOpen,
    setOpen,
    primaryButtonText,
    action,
    primaryButtonColorSchema,
    cancelButtonColorSchema,
    alertActionTrigger = true
}) => {

    return (
        <>
            <AlertDialog open={isOpen} onOpenChange={setOpen}>
                {alertActionTrigger && (<AlertDialogTrigger asChild>
                    <Button variant="outline">{label}</Button>
                </AlertDialogTrigger>)}
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>{title}</AlertDialogTitle>
                        <AlertDialogDescription>
                            {description}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel
                            className={clsx("h-8", cancelButtonColorSchema && cancelButtonColorSchema)}>Cancel</AlertDialogCancel>
                        <AlertDialogAction className={clsx("h-8", primaryButtonColorSchema && primaryButtonColorSchema)}
                            onClick={action}>{primaryButtonText ? primaryButtonText : "Confirm"}</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
}

AlertDialogModal.displayName = "AlertDialogModal";
(AlertDialogModal as any).version = "1.0.1";

export default AlertDialogModal
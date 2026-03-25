import { Button } from "@/components/ui/button"
import React, { JSX } from "react";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from "@/components/ui/dialog.tsx";
import { clsx } from "clsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";

interface IModalProps {
    isOpen: boolean;
    onOpen: (isOpen: boolean) => any
    label?: string;
    title?: string;
    className?: string;
    description?: string;
    disablePrimaryButton?: boolean;
    hideCancelButton?: boolean;
    hidePrimaryButton?: boolean;
    primaryButtonText?: string;
    primaryAction?: () => any;
    primaryButtonColorScheme?: string;
    cancelButtonColorScheme?: string;
    children: any;
    isLoading?: boolean;
    modalDialogTrigger?: boolean
    customSecondaryFooter?: any;
    titleRender?: any;
}

const Modal: React.FC<IModalProps> = ({
    isOpen,
    onOpen,
    className = "sm:max-w-[425px]",
    label,
    title,
    description,
    disablePrimaryButton,
    hidePrimaryButton,
    primaryButtonText = "Continue",
    hideCancelButton,
    primaryAction,
    primaryButtonColorScheme,
    cancelButtonColorScheme,
    children,
    isLoading,
    modalDialogTrigger = true,
    customSecondaryFooter,
    titleRender = undefined
}) => {

    const headerSkeleton: JSX.Element = (
        <DialogHeader>
            <DialogTitle><Skeleton className="h-4 w-[150px]" /></DialogTitle>
            <DialogDescription><Skeleton className="h-4 w-[300px]" /></DialogDescription>
        </DialogHeader>
    )

    const childrenSkeleton: JSX.Element = (
        <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-[350px]" />
            <Skeleton className="h-4 w-[350px]" />
            <Skeleton className="h-4 w-[350px]" />
        </div>
    )

    const footerSkeleton: JSX.Element = (
        <DialogFooter>
            <DialogClose asChild>
                <Skeleton className="h-4 w-[80px]" />
            </DialogClose>
            <Skeleton className="h-4 w-[80px]" />
        </DialogFooter>
    )

    return (
        <>
            <Dialog open={isOpen} onOpenChange={onOpen}>
                {modalDialogTrigger && (<DialogTrigger asChild>
                    <Button variant="outline">{label}</Button>
                </DialogTrigger>)}
                <DialogContent className={className} onInteractOutside={(event) => event.preventDefault()}>
                    {isLoading ? headerSkeleton : (<DialogHeader>
                        <DialogTitle>{titleRender ? titleRender : title}</DialogTitle>
                        <DialogDescription>
                            {description}
                        </DialogDescription>
                    </DialogHeader>)}
                    {isLoading ? childrenSkeleton : children}
                    {isLoading ? footerSkeleton : (
                        <DialogFooter className="!flex !items-center !justify-between w-full">
                            {customSecondaryFooter && customSecondaryFooter}

                            <div className="flex items-center gap-3 ml-auto">
                                {!hideCancelButton && (<DialogClose asChild>
                                    <Button variant={"destructive"} className={clsx("", cancelButtonColorScheme && cancelButtonColorScheme)}
                                        type="submit">Cancel</Button>
                                </DialogClose>)
                                }
                                {!hidePrimaryButton && <Button disabled={disablePrimaryButton}
                                    onClick={primaryAction}
                                    className={clsx("", primaryButtonColorScheme && primaryButtonColorScheme)}
                                    type="submit">{primaryButtonText}</Button>}
                            </div>
                        </DialogFooter>
                    )}
                </DialogContent>
            </Dialog>
        </>
    )
}

Modal.displayName = "Modal";
(Modal as any).version = "1.0.2";

export default Modal
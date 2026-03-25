import { Button } from "@/components/ui/button";
import { ColorSchemaType } from "@/types/common.type";
import { COLOR_SCHEMAS } from "@/utils/utils";
import { ReloadIcon } from "@radix-ui/react-icons";
import clsx from "clsx";
import { get } from "lodash";
import React, { useMemo } from "react";

interface PanelProps {
    children: React.ReactNode;
    title?: string;
    topPadding?: boolean;
    actions?: Array<PanelActionType>;
    classNames?: string;
    disabled?: boolean;
}

export type PanelActionType = {
    text: string;
    onClick: () => void;
    isDisabled?: boolean;
    buttonColorScheme?: ColorSchemaType;
    buttonVariant?: "link" | "default" | "destructive" | "outline" | "secondary" | "ghost" | null | undefined;
    isLoading?: boolean;
}

const isAFormComponent = (type: string | undefined) => {
    if (!type) return false;
    return type === "FormInput" || type === "FormTextArea" || type === "FormDropDown" || type === "FormSelect" || type === "FormCheckBox" || type === "FormSearchableDropdown" || type === "FormDatePicker";
}

export const Panel = ({ children, title, topPadding, actions, classNames, disabled }: PanelProps) => {
    const actionMarkup = useMemo(() => {
        if (!actions) return null;
        return actions.map((action: PanelActionType, index: number) => (
            <Button key={index}
                size={"sm"}
                className={clsx("cursor-pointer", action.buttonColorScheme && COLOR_SCHEMAS[action.buttonColorScheme], (action.isLoading || action.isDisabled) && "cursor-not-allowed", (action.buttonColorScheme && action.buttonVariant != 'outline') && 'border-none')}
                disabled={Boolean(action.isDisabled) || action.isLoading}
                variant={action.buttonVariant || 'outline'}
                onClick={action.onClick || (() => {
                })}>
                {action.isLoading && <ReloadIcon className=" mr-2 h-4 w-4 animate-spin" />}
                {action.text}
            </Button>
        ));
    }, [actions]);

    const cloneChildrenWithProps = (children: React.ReactNode, props: any) => {
        return React.Children.map(children, child => {
            if (React.isValidElement(child)) {
                if (typeof child.type === "function" && isAFormComponent(get(child, 'type.name'))) {
                    return React.cloneElement(child, { isDisabled: props.isDisabled || child.props.isDisabled } as any);
                }

                if (typeof child.type !== "function" && isAFormComponent(get(child, 'type.render.displayName'))) {
                    return React.cloneElement(child, { isDisabled: props.isDisabled || child.props.isDisabled } as any);
                }

                return child;
            }
            return child;
        });
    }

    return (
        <div className={clsx('bg-white p-3 rounded-lg drop-shadow-sm border w-full', topPadding && 'mt-3')}>
            <div className="flex items-center justify-between">
                {title && <p className="font-semibold mb-2">{title}</p>}

                {actionMarkup && (
                    <div className="flex items-center gap-3">
                        {actionMarkup}
                    </div>
                )}
            </div>

            <div className={clsx(classNames && classNames)}>
                {cloneChildrenWithProps(children, { isDisabled: disabled })}
            </div>
        </div>
    );
};

Panel.displayName = "Panel";
(Panel as any).version = "1.0.1";
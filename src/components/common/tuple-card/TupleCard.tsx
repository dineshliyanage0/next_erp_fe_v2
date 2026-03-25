import { Separator } from "@/components/ui/separator";
import clsx from "clsx";
import { get } from "lodash";
import React, { Fragment, ReactElement, cloneElement, isValidElement } from "react";

interface ITupleCard {
    children?: ReactElement[] | ReactElement | JSX.Element,
    title?: string
    isLoading?: boolean,
    className?: string,
    hideSeparators?: boolean
    lineGap?: number
}

const isATupleCardLine = (child: any) => {
    return (typeof child.type === "function" && (get(child, 'type.displayName') == 'TupleCardLine'))
}

function TupleCard({ children, title, isLoading, className, hideSeparators = false, lineGap = 2 }: ITupleCard) {

    const addSeparators = (children: ReactElement[] | ReactElement) => {
        return React.Children.toArray(children).reduce((acc: ReactElement[], child: any, index, array) => {
            const element = isValidElement(child)
                ? cloneElement(child, (isATupleCardLine(child) ? { isLoading } : {}) as any)
                : child;

            acc.push(element);

            if (
                index < array.length - 1 && // Not the last element
                !hideSeparators && // Not explicitly hidden
                !((array[index + 1] as any)?.type == Fragment) // Not a Fragment
            ) {
                acc.push(<Separator key={`separator-${index}`} />);
            }

            return acc;
        }, []);
    };

    return (
        <div
            style={{ gap: `${lineGap}px` }}
            className={clsx(
                "bg-white p-3 rounded-lg drop-shadow-sm border mb-3 flex flex-col",
                className && className)}>
            {title && <p className="font-semibold mb-1">{title}</p>}
            {addSeparators(children as any)}
        </div>
    )
}

TupleCard.displayName = "TupleCard";
(TupleCard as any).version = "1.0.5";

export default TupleCard
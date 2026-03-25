import React, { cloneElement, Fragment, isValidElement, ReactElement } from "react";
import { StepperController } from "../hooks/useStepper";

export const StepList = ({ children, controller, reachableLimit }: { children: any, controller?: StepperController, reachableLimit?: number }) => {
    if (!controller) return <></>

    const { step, setStep } = controller

    const addSeparators = (children: ReactElement[] | ReactElement) => {
        return React.Children.toArray(children).reduce((acc: ReactElement[], child: any, index, array) => {

            const stepIndex = (index + 1)
            const onClick = () => setStep(stepIndex)
            const props = { index: stepIndex, isActive: (step == stepIndex), onClick, controller, reachableLimit }

            const element: any = isValidElement(child) ? cloneElement(child as any, props) : child;
            acc.push(element);

            if (child.type === Fragment) {
                return acc;
            }

            if (index < array.length - 1) {
                acc.push(<StepDivider key={`separator-${index}`} />);
            }

            return acc;
        }, []);
    };


    return (
        <div className="flex items-center justify-between">
            {addSeparators(children)}
        </div>
    )
}

StepList.displayName = 'StepList';

const StepDivider = () => {
    return <div className="w-full h-2 border-b border-cyan-700 mb-[29px]"></div>
}
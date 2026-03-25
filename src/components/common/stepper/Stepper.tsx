import { get } from "lodash";
import { LoaderIcon } from "lucide-react";
import React, { cloneElement, ReactElement, useEffect } from "react";
import { StepperController } from "./hooks/useStepper";

const isStepList = (child: any) => {
    return (typeof child.type === "function" && (get(child, 'type.displayName') == 'StepList'))
}

const isStepContent = (child: any) => {
    return (typeof child.type === "function" && (get(child, 'type.displayName') == 'StepContent'))
}

export interface StepperProps {
    children: any,
    controller: StepperController,
    defaultStep?: number
    isLoading?: boolean,
    loadingComponent?: ReactElement,
    reachableLimit?: number
}

export const Stepper = ({ children, controller, defaultStep = 1, isLoading = false, reachableLimit, loadingComponent = undefined }: StepperProps) => {
    if (!controller) return <p>Please pass controller to the Stepper</p>

    const { step, config } = controller

    useEffect(() => {
        if (config?.automaticallyRenderDefaultStep) {
            controller.setStep(defaultStep as any)
        }
    }, [defaultStep])

    const stepList = React.Children.toArray(children as any).find((child) =>
        (React.isValidElement(child) && isStepList(child)));


    const stepContent = React.Children.toArray(children as any).find((child) =>
        (React.isValidElement(child) && isStepContent(child) && (child.props?.step == step)));

    const loader = loadingComponent ? loadingComponent : (
        <div className="h-[20vh] w-full flex justify-center items-center">
            <LoaderIcon className="animate-spin w-8 h-8" size={"md"} />
        </div>
    )

    const reachLimit = reachableLimit || (stepList as any).props.children.length

    return (
        <div>
            {cloneElement(stepList as any, { controller, reachableLimit: reachLimit })}
            <div className="mt-2"></div>
            {isLoading ? loader : stepContent}
        </div>
    )

}

Stepper.displayName = "Stepper";
(Stepper as any).version = "1.0.2";
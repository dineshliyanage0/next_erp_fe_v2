import clsx from "clsx"
import { StepperController } from "../hooks/useStepper"

export interface StepTriggerProps {
    index?: number,
    title: string,
    isActive?: boolean
    onClick?: any,
    disable?: boolean,
    controller?: StepperController,
    reachableLimit?: number
}


export const StepTrigger = ({ index = 1, title, isActive = false, onClick = () => { }, disable = false, controller, reachableLimit = 1 }: StepTriggerProps) => {
    if (!controller) return null;

    const { step } = controller

    const isNavigable = (((index <= step) || (index <= reachableLimit)) && !disable)

    return (
        <div onClick={(!disable && isNavigable) ? onClick : () => { }} className={clsx("flex flex-col items-center gap-1 cursor-pointer", (disable && !isNavigable) && '!cursor-not-allowed')}>
            <div className={clsx("rounded-full w-10 h-10 flex items-center justify-center", (isActive || isNavigable) ? 'bg-cyan-600' : 'bg-gray-400 transition-all !cursor-not-allowed', disable && '!bg-gray-200', isActive && '!bg-cyan-900')}>
                <div className="font-bold text-md text-white">{index}</div>
            </div>
            <div className={clsx("whitespace-nowrap", disable && 'text-gray-500')}>{title}</div>
        </div>
    )
}


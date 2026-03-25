import { useState } from "react"

export interface StepperController {
    step: number,
    setStep: (step: number) => void,
    next?: () => void,
    prev?: () => void,
    config: StepperConfig
}

interface StepperConfig {
    automaticallyRenderDefaultStep?: boolean
}

const initialConfig: StepperConfig = {
    automaticallyRenderDefaultStep: true
}

export const useStepper = (innConfig: StepperConfig = initialConfig): StepperController => {
    const { automaticallyRenderDefaultStep } = innConfig;
    const innerDefaultStep = automaticallyRenderDefaultStep ? 1 : -99;

    const [step, setStep] = useState(innerDefaultStep)

    const next = () => {
        setStep((p: number) => (p + 1))
    }

    const prev = () => {
        if (step > 1) {
            setStep((p: number) => (p - 1))
        }
    }

    return {
        step,
        setStep,
        next,
        prev,
        config: innConfig
    }
}

export interface StepContentProps {
    step: number
    children: any
}

export const StepContent = ({ step, children }: StepContentProps) => {
    return (
        <div>
            {children}
        </div>
    )
}

StepContent.displayName = 'StepContent';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import clsx from "clsx"
import { isEmpty } from "lodash"
import { Link } from "lucide-react"
import { ReactElement } from "react"

interface NumberCardInput {
    label: string
    value: number | string
}

interface NumberCardGeneralProps {
    label: string
    value?: number | string
    labelClassName?: string
    containerClassName?: string
    valueClassName?: string
    link?: string
    valueSet?: NumberCardInput[]
    icon?: ReactElement,
    onClick?: () => void,
    isLoading?: boolean
}

export const NumberCard = ({ containerClassName, isLoading = false, labelClassName, valueClassName, valueSet, label, link, value, icon = <Link className="hover:shadow-2xl h-5" />, onClick = () => { } }: NumberCardGeneralProps) => {

    return (
        <Card onClick={onClick} className={clsx(containerClassName && containerClassName)}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className={clsx("text-sm font-medium", labelClassName && labelClassName)}>
                    {label}
                </CardTitle>
                {/* target="_blank" */}
                {link && <a className="cursor-pointer" href={link}>{icon}</a>}
            </CardHeader>
            <CardContent>
                {(value != undefined && !isLoading) && <div className={clsx("text-2xl font-bold", valueClassName && valueClassName)}>{value}</div>}

                {isLoading && <Skeleton className="w-16 h-8" />}

                {valueSet && !isLoading && !isEmpty(valueSet) && (
                    <ul className="mt-3 flex flex-col gap-1">
                        {valueSet.map((item, index) => <NumberCardLine key={index} label={item.label} value={item.value} />)}
                    </ul>
                )}
            </CardContent>
        </Card>
    )
}

NumberCard.displayName = "NumberCard";
(NumberCard as any).version = "1.0.2";

const NumberCardLine = ({ label, value }: NumberCardInput) => {
    return (
        <li className="flex items-center justify-between border-b last:border-none pb-1 last:pb-0">
            <p className="text-sm text-gray-800">{label}</p>
            <p className="text-sm font-semibold text-gray-800">{value}</p>
        </li>
    )
}
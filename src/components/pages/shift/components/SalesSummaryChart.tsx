import { TrendingUp } from "lucide-react"
import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from "recharts"

import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import {
    ChartConfig,
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from "@/components/ui/chart"
import { useParams } from "react-router-dom"

const chartConfig = {
    desktop: {
        label: "Quantity",
        color: "hsl(var(--chart-1))",
    },
    mobile: {
        label: "Mobile",
        color: "hsl(var(--chart-2))",
    },
    label: {
        color: "hsl(var(--background))",
    },
} satisfies ChartConfig

const SalesSummaryChart = ({ data, title }: any) => {

    const { id } = useParams()

    const convertToNumber = (value: any) => {
        if (typeof value === "string" && value.includes(","))
            return value.replace(/,/g, "")
        return value
    }

    const chartData = data.map((line: any) => (
        { month: line.item_name, desktop: convertToNumber(line.line_total_qty), mobile: convertToNumber(line.line_total) }
    ))

    return (
        <div className='col-span-4 border rounded-md mt-3'>
            <CardHeader>
                <CardTitle>{title}</CardTitle>
                <CardDescription>{id}</CardDescription>
            </CardHeader>
            <CardContent className="h-full p-0">
                <ChartContainer config={chartConfig}>
                    <BarChart
                        accessibilityLayer
                        data={chartData}
                        margin={{
                            left: 20,
                            right: 20,
                            top: 20,
                        }}
                    >
                        <CartesianGrid vertical={false} />
                        <XAxis
                            dataKey="month"
                            type="category"
                            tickLine={false}
                            tickMargin={10}
                            axisLine={false}
                            tickFormatter={(value) => value.slice(0, 3)}
                        />
                        <YAxis dataKey="desktop" type="number" hide />
                        <ChartTooltip
                            cursor={false}
                            content={<ChartTooltipContent indicator="line" />}
                        />
                        <Bar
                            dataKey="desktop"
                            layout="vertical"
                            fill="var(--color-desktop)"
                            radius={4}
                        >
                            <LabelList
                                dataKey="month"
                                position="insideBottom"
                                offset={8}
                                className="fill-[--color-label]"
                                fontSize={12}
                            />
                            <LabelList
                                dataKey="desktop"
                                position="top"
                                offset={8}
                                className="fill-foreground"
                                fontSize={12}
                            />
                        </Bar>
                    </BarChart>
                </ChartContainer>
            </CardContent>
        </div>
    )
}

export default SalesSummaryChart;
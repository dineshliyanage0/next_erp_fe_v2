import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from "recharts"
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import {
    ChartConfig,
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from "@/components/ui/chart"
import clsx from "clsx"

const chartData = [
    { name: "Nimesha", desktop: 186, mobile: 80 },
    { name: "Dasun", desktop: 305, mobile: 200 },
    { name: "Malaka", desktop: 237, mobile: 120 },
    { name: "Lakwin", desktop: 73, mobile: 190 },
    { name: "Kavindu", desktop: 209, mobile: 130 },
    { name: "Madhura", desktop: 214, mobile: 140 },
    { name: "Thirosh", desktop: 214, mobile: 140 },
]

const chartConfig = {
    desktop: {
        label: "Desktop",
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

const BarChartView = ({ className }: any) => {

    return (
        <Card className={clsx("flex flex-col h-full", className)}>
            <CardHeader className="items-start pb-0 pl-3 pt-3 ">
                <CardTitle>Workload by task</CardTitle>
                <CardDescription>Showing total workload for the project</CardDescription>
            </CardHeader>
            <CardContent className="h-full p-2 px-3 flex justify-center items-end">
                <ChartContainer className="w-full h-full" config={chartConfig}>
                    <BarChart
                        accessibilityLayer
                        data={chartData}
                        layout="vertical"
                        margin={{
                            right: 25,
                        }}
                        barGap={0}
                    >
                        <CartesianGrid startOffset={0} horizontal={false} />
                        <YAxis
                            dataKey="name"
                            type="category"
                            tickLine={false}
                            tickMargin={10}
                            axisLine={false}
                            tickFormatter={(value) => value.slice(0, 3)}
                            hide
                        />
                        <XAxis dataKey="desktop" type="number" hide />
                        <ChartTooltip
                            cursor={false}
                            content={<ChartTooltipContent indicator="line" />}
                        />
                        <Bar
                            dataKey="desktop"
                            layout="vertical"
                            fill="var(--color-desktop)"
                            radius={8}
                        >
                            <LabelList
                                dataKey="name"
                                position="insideLeft"
                                offset={12}
                                className="fill-[--color-label]"
                                fontSize={12}
                            />
                            <LabelList
                                dataKey="desktop"
                                position="right"
                                offset={8}
                                className="fill-foreground"
                                fontSize={12}
                            />
                        </Bar>
                    </BarChart>
                </ChartContainer>
            </CardContent>
        </Card>
    )
}

export default BarChartView
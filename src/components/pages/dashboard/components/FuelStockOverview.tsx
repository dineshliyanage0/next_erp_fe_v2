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
import { DASHBOARD } from "@/consts/methods.consts"
import { DASHBOARD_TAGS } from "@/consts/tag.consts"
import clsx from "clsx"
import { useFrappeGetCall } from "frappe-react-hooks"
import _ from "lodash"
import { Loader } from "lucide-react"
import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from "recharts"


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


const FuelStockOverview = ({ className }: any) => {

    const {
        data,
        isLoading
    } = useFrappeGetCall(DASHBOARD.WAREHOUSE_WISE_STOCK_VALUE, {}, DASHBOARD_TAGS.WAREHOUSE_WISE_STOCK_VALUE)
    const tableData = _.get(data, "message", [])

    return (
        <>
            {isLoading ?
                <div className={clsx("flex flex-col h-full", className)}>
                    <Loader className="mx-auto animate-spin" />
                </div>
                : (
                    <Card className={clsx("flex flex-col h-full", className)}>
                        <CardHeader className="items-start pb-0 pl-3 pt-3 ">
                            <CardTitle>Warehouse stock levels</CardTitle>
                            <CardDescription>Warehouse wise fuel stock summary</CardDescription>
                        </CardHeader>
                        <CardContent className="h-full p-2 px-3 flex justify-center items-end">
                            <ChartContainer className="w-full h-full" config={chartConfig}>
                                <BarChart
                                    accessibilityLayer
                                    data={tableData}
                                    layout="vertical"
                                    margin={{
                                        right: 25,
                                    }}
                                    barGap={0}
                                >
                                    <CartesianGrid startOffset={0} horizontal={false} />
                                    <YAxis
                                        dataKey="warehouse"
                                        type="category"
                                        tickLine={false}
                                        tickMargin={10}
                                        axisLine={false}
                                        tickFormatter={(value) => value.slice(0, 3)}
                                        hide
                                    />
                                    <XAxis dataKey="value" type="number" hide />
                                    <ChartTooltip
                                        cursor={false}
                                        content={<ChartTooltipContent indicator="line" />}
                                    />
                                    <Bar
                                        dataKey="value"
                                        layout="vertical"
                                        fill="var(--color-desktop)"
                                        radius={8}
                                    >
                                        <LabelList
                                            dataKey="value"
                                            position="insideLeft"
                                            offset={12}
                                            className="fill-black"
                                            fontSize={12}
                                        />
                                        <LabelList
                                            dataKey="warehouse"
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
                )}
        </>
    );
};

export default FuelStockOverview;
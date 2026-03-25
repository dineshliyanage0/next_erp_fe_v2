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


const StockOverview = () => {

    const { data, isLoading } = useFrappeGetCall(
        DASHBOARD.WAREHOUSE_WISE_STOCK_VALUE,
        {},
        DASHBOARD_TAGS.WAREHOUSE_WISE_STOCK_VALUE,
        { revalidateIfStale: true }
    )
    const tableData = _.get(data, "message", [])

    return (
        <>
            {isLoading ?
                <div className={clsx("flex flex-col h-full")}>
                    <Loader className="mx-auto animate-spin" />
                </div>
                : (
                    <Card className={clsx("flex flex-col")}>
                        <CardHeader className="items-start pb-0 pl-3 pt-3 ">
                            <CardTitle>Warehouse stock levels</CardTitle>
                            <CardDescription>Warehouse wise stock summary</CardDescription>
                        </CardHeader>
                        <CardContent className="h-full p-2 px-3 flex justify-center items-end">
                            <ChartContainer className="w-full max-h-[300px]" config={chartConfig}>
                                <BarChart
                                    accessibilityLayer
                                    data={tableData}
                                    margin={{
                                        right: 25,
                                    }}
                                    barGap={0}
                                >
                                    <CartesianGrid startOffset={0} horizontal={true} vertical={false} />
                                    <XAxis
                                        dataKey="warehouse"
                                        type="category"
                                        tickLine={false}
                                        tickMargin={10}
                                        axisLine={false}

                                    />
                                    <YAxis dataKey="value" type="number" hide />
                                    <ChartTooltip
                                        cursor={false}
                                        content={<CustomTooltip indicator="line" />}
                                    />
                                    <Bar
                                        dataKey="value"
                                        layout="vertical"
                                        fill="var(--color-desktop)"
                                        radius={8}
                                    >
                                        <LabelList
                                            dataKey="value"
                                            position="insideBottom"
                                            offset={12}
                                            className="fill-black"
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

export default StockOverview;

const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
        const data = payload[0].payload;

        return (
            <div className="rounded-lg border border-border/50 bg-background px-3 py-2 text-xs shadow-xl">
                <p className="text-muted-foreground">
                    Warehouse:{" "}
                    <span className="font-mono text-foreground">
                        {data.warehouse}
                    </span>
                </p>
                <p className="text-muted-foreground">
                    Stock Value:{" "}
                    <span className="font-mono text-foreground">
                        {data.value}
                    </span>
                </p>
            </div>
        );
    }

    return null;
};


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

const PurchaseReceiptTrendsOverview = () => {

    const { data, isLoading } = useFrappeGetCall(
        DASHBOARD.GET_PURCHASE_RECEIPT_TRENDS,
        {},
        DASHBOARD_TAGS.MONTHLY_PURCHASE_RECEIPT_TRENDS,
        { revalidateIfStale: true }
    )
    const tableData = _.get(data, "message", [])

    const formatShortCurrency = (value: number) => {
        const absValue = Math.abs(value);

        if (absValue >= 1_000_000_000) {
            return `Rs. ${(value / 1_000_000_000).toFixed(2)}B`;
        } else if (absValue >= 1_000_000) {
            return `Rs. ${(value / 1_000_000).toFixed(2)}M`;
        } else if (absValue >= 1_000) {
            return `Rs. ${(value / 1_000).toFixed(2)}K`;
        }
        return `Rs. ${value.toFixed(2)}`;
    };

    return (
        <>
            {isLoading ?
                <div className={clsx("flex flex-col justify-center h-[300px]")}>
                    <Loader className="mx-auto animate-spin" />
                </div>
                : (
                    <Card className={clsx("flex flex-col")}>
                        <CardHeader className="items-start pb-0 pl-3 pt-3 ">
                            <CardTitle>Purchasing Trends</CardTitle>
                            <CardDescription>Item wise monthly trends in purchases</CardDescription>
                        </CardHeader>
                        <CardContent className="h-full p-2 px-3 flex justify-center items-end">
                            <ChartContainer className="w-full max-h-[300px] mt-3" config={chartConfig}>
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
                                        dataKey="item_code"
                                        type="category"
                                        tickLine={false}
                                        tickMargin={10}
                                        axisLine={false}
                                    />
                                    <YAxis dataKey="value" type="number" hide />
                                    <ChartTooltip
                                        cursor={false}
                                        content={<CustomTooltip />}
                                    />
                                    <Bar
                                        dataKey="value"
                                        layout="vertical"
                                        fill="var(--color-desktop)"
                                        radius={8}
                                    >
                                        <LabelList
                                            dataKey="value"
                                            content={({ x, y, width, height, value }: any) => {
                                                const formatted = formatShortCurrency(value)
                                                return (
                                                    <text
                                                        x={x + width / 2}
                                                        y={y + height - 4}
                                                        textAnchor="middle"
                                                        fill="black"
                                                        fontSize={12}
                                                    >
                                                        {formatted}
                                                    </text>
                                                )
                                            }}
                                        />
                                        <LabelList
                                            dataKey="warehouse"
                                            position="top"
                                            offset={8}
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

export default PurchaseReceiptTrendsOverview;

const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
        const data = payload[0].payload;
        const formattedValue = Number(data.value).toLocaleString("en-LK", {
            style: "currency",
            currency: "LKR",
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        });

        return (
            <div className="rounded-lg border border-border/50 bg-background px-3 py-2 text-xs shadow-xl">
                <p className="font-medium text-foreground">{data.label}</p>
                <p className="text-muted-foreground">
                    Total Received Amount:{" "}
                    <span className="font-mono text-foreground">
                        {formattedValue}
                    </span>
                </p>
            </div>
        );
    }

    return null;
};
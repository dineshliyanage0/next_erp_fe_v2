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
import { Loader } from "lucide-react"
import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from "recharts"
import _ from "lodash"

const chartConfig = {
    desktop: {
        label: "Top Selling Items",
        color: "hsl(var(--chart-1))",
    },
    label: {
        color: "hsl(var(--background))",
    },
} satisfies ChartConfig

const TopSellingItemsOverview = () => {

    const { data, isLoading } = useFrappeGetCall(
        DASHBOARD.TOP_SELLING_ITEMS,
        {},
        DASHBOARD_TAGS.TOP_SELLING_OTHER_ITEMS,
        { revalidateIfStale: true }
    )

    const chartData = _.get(data, "message", [])

    const CustomTooltip = ({ active, payload }: any) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;
            const formattedQuantity = Number(data.quantity).toLocaleString("en-LK");

            return (
                <div className="rounded-lg border border-border/50 bg-background px-3 py-2 text-xs shadow-xl">
                    <p className="font-medium text-foreground">{data.item_name}</p>
                    <p className="text-muted-foreground">
                        Quantity Sold:{" "}
                        <span className="font-mono text-foreground">
                            {formattedQuantity}
                        </span>
                    </p>
                </div>
            );
        }

        return null;
    };

    return (
        <>
            {isLoading ? (
                <div className={clsx("flex flex-col h-full")}>
                    <Loader className="mx-auto animate-spin" />
                </div>
            ) : (
                <Card className="flex flex-col">
                    <CardHeader className="items-start pb-0 pl-3 pt-3">
                        <CardTitle>Top Selling Items</CardTitle>
                        <CardDescription>Top selling items based on quantity</CardDescription>
                    </CardHeader>
                    <CardContent className="h-full p-2 px-3 flex justify-center items-end">
                        <ChartContainer className="w-full max-h-[300px]" config={chartConfig}>
                            <BarChart
                                data={chartData}
                                margin={{ right: 25 }}
                                barGap={0}
                            >
                                <CartesianGrid horizontal={true} vertical={false} />
                                <XAxis
                                    dataKey="item_code"
                                    type="category"
                                    tickLine={false}
                                    tickMargin={10}
                                    axisLine={false}
                                />
                                <YAxis dataKey="quantity" type="number" hide />
                                <ChartTooltip
                                    cursor={false}
                                    content={<CustomTooltip />}
                                />
                                <Bar
                                    dataKey="quantity"
                                    layout="vertical"
                                    fill="var(--color-desktop)"
                                    radius={8}
                                >
                                    <LabelList
                                        dataKey="quantity"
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
    )
}

export default TopSellingItemsOverview

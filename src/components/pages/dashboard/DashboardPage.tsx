import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card.tsx";
import { DASHBOARD } from "@/consts/methods.consts.ts";
import { DASHBOARD_TAGS } from "@/consts/tag.consts.ts";
import { stringIsEmpty } from "@/utils/utils.ts";
import { useFrappeGetCall, useFrappePostCall } from "frappe-react-hooks";
import {
    Link,
    RefreshCw
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { AccountDetailsTable } from "./components/AccountDetailsTable";
import PurchaseReceiptTrendsOverview from "./components/PurchaseReceiptTrendsOverview";
import StockOverview from "./components/StockOverview";
import TopSellingItemsOverview from "./components/TopSellingItemsOverview";
import TopSellingItemsTable from "./components/TopSellingItemsTable";

const DashboardPage = () => {
    const navigate = useNavigate()
    const [isRefreshing, setIsRefreshing] = useState(false)
    const { data } = useFrappeGetCall(
        DASHBOARD.NUMBER_CARD_VALUES,
        {},
        DASHBOARD_TAGS.NUMBER_CARD_VALUES_FOR_FUEL,
        { revalidateIfStale: true }
    )

    const { call } = useFrappePostCall(DASHBOARD.CALCULATE_NUMBER_CARD_VALUES_FOR_FUEL)

    const handleRefresh = async () => {
        if (isRefreshing) return
        setIsRefreshing(true)
        try {
            await call({})
            toast.success("The updated sales figures will be visible shortly")
        } catch (error) {

        } finally {
            setTimeout(() => setIsRefreshing(false), 60 * 1000)
        }
    }

    const dashboard = (
        <>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
                <Card className="bg-primary text-stone-100">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Total Warehouses
                        </CardTitle>
                        {!isRefreshing && <RefreshCw onClick={handleRefresh} className="cursor-pointer" />}
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stringIsEmpty(data?.message?.total_warehouses)}</div>
                    </CardContent>
                </Card>
                <Card className="bg-primary text-stone-100">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium ">
                            Total Active Items
                        </CardTitle>
                        {!isRefreshing && <RefreshCw onClick={handleRefresh} className="cursor-pointer" />}
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stringIsEmpty(data?.message?.total_active_items)}</div>
                    </CardContent>
                </Card>
                <Card className="bg-primary text-stone-100">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Total Stock Value
                        </CardTitle>
                        {!isRefreshing && <RefreshCw onClick={handleRefresh} className="cursor-pointer" />}
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stringIsEmpty(data?.message?.total_stock_value)}</div>
                    </CardContent>
                </Card>
                <Card
                    onClick={() => {
                        if (data?.message?.current_shift?.name) {
                            navigate(`/app/shift/${stringIsEmpty(data.message.current_shift.name)}`);
                        }
                    }}
                    className={`bg-primary text-stone-100 ${data?.message?.current_shift?.name ? 'cursor-pointer' : ''
                        }`}
                >
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Total Sales Today
                        </CardTitle>
                        <Link />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stringIsEmpty(data?.message?.today_sales)}</div>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-3 md:grid-cols-2 mt-3">
                <StockOverview />
                <TopSellingItemsOverview />
            </div>
            <div className="mt-3">
                <AccountDetailsTable />
            </div>

            <div className="grid gap-3 md:grid-cols-2 mt-3">
                <TopSellingItemsTable />
                <PurchaseReceiptTrendsOverview />
            </div>

        </>
    )

    return dashboard
}

export default DashboardPage
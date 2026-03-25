import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CUSTOMER } from "@/consts/methods.consts"
import { CUSTOMER_TAGS } from "@/consts/tag.consts"
import { currencyFormatter } from "@/utils/utils"
import { useFrappeGetCall } from "frappe-react-hooks"
import { get } from "lodash"
import { StickyNote } from "lucide-react"
import { useParams } from "react-router-dom"

const CustomerGeneralStatCards = () => {
    const { id } = useParams()

    const swrKey = CUSTOMER_TAGS.GET_GENERAL_STAT_CARDS_VALUES + id

    const { data: _itemData, isLoading }: any = useFrappeGetCall(
        CUSTOMER.GET_GENERAL_STAT_CARDS_VALUES,
        { _id: id },
        swrKey
    )

    const data: any = get(_itemData, 'message', {})
    const totalOutstandingBalance = get(data, 'total_outstanding_balance', 0)
    const totalUnpaidBalance = get(data, 'total_unpaid_balance', 0)
    const overdueAmount = get(data, 'overdue_amount', 0)
    const totalUnallocatedPayments = get(data, 'total_unallocated_payments', 0)

    return (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4 mb-3">
            <Card className="bg-primary text-stone-100">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium ">
                        Total Outstanding Balance
                    </CardTitle>

                    <StickyNote />
                </CardHeader>
                <CardContent >
                    <div className="text-2xl font-bold">
                        {currencyFormatter(totalOutstandingBalance)}
                    </div>
                </CardContent>
            </Card>
            <Card className="bg-primary text-stone-100">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium ">
                        Total Unpaid Balance
                    </CardTitle>

                    <StickyNote />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">
                        {currencyFormatter(totalUnpaidBalance)}
                    </div>
                </CardContent>
            </Card>
            <Card className="bg-primary text-stone-100">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium ">
                        Overdue Amount
                    </CardTitle>

                    <StickyNote />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">
                        {currencyFormatter(overdueAmount)}
                    </div>
                </CardContent>
            </Card>
            <Card className="bg-primary text-stone-100">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium ">
                        Total Unallocated Payments
                    </CardTitle>

                    <StickyNote />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">
                        {currencyFormatter(totalUnallocatedPayments)}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}

export default CustomerGeneralStatCards
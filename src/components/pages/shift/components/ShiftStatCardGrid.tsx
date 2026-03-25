import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card.tsx";
import { Banknote, CreditCard, NotebookTabs, NotepadText, ArrowDownWideNarrow } from "lucide-react";
import { useParams } from "react-router-dom";
import { useFrappeGetCall } from "frappe-react-hooks";
import { SHIFT } from "@/consts/methods.consts.ts";
import { SHIFT_TAG } from "@/consts/tag.consts.ts";
import { currencyFormatter } from "@/utils/utils.ts";

const ShiftStatCardGrid = () => {
    const { id } = useParams()
    const swrKey = SHIFT_TAG.NUMBER_CARD_VALUES + id
    const { data } = useFrappeGetCall(SHIFT.GET_NUMBER_CARD_VALUES, { id }, swrKey)

    return (
        <>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5 mb-3">
                <Card className="bg-primary text-stone-100">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium ">
                            Total Sales
                        </CardTitle>
                        <NotepadText />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{currencyFormatter(data?.message?.invoiced_total ?? 0)}</div>
                    </CardContent>
                </Card>

                <Card className="bg-primary text-stone-100">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium ">
                            Total Cash Sale
                        </CardTitle>
                        <Banknote />
                    </CardHeader>
                    <CardContent>
                        <div
                            className="text-2xl font-bold">{currencyFormatter(data?.message.total_cash_balance ?? 0)}</div>
                    </CardContent>
                </Card>

                <Card className="bg-primary text-stone-100">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium ">
                            Total Credit Card Sales
                        </CardTitle>
                        <CreditCard />
                    </CardHeader>
                    <CardContent>
                        <div
                            className="text-2xl font-bold">{currencyFormatter(data?.message.total_other_balance ?? 0)}</div>
                    </CardContent>
                </Card>

                <Card className="bg-primary text-stone-100">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium ">
                            Credit Invoice Total
                        </CardTitle>
                        <NotebookTabs />
                    </CardHeader>
                    <CardContent>
                        <div
                            className="text-2xl font-bold">{currencyFormatter(data?.message.total_credit_balance ?? 0)}</div>
                    </CardContent>
                </Card>                

                <Card className="bg-primary text-stone-100">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium ">
                            Pumper Outstanding
                        </CardTitle>
                        <ArrowDownWideNarrow />
                    </CardHeader>
                    <CardContent>
                        <div
                            className="text-2xl font-bold">{currencyFormatter(data?.message.cash_receivable ?? 0)}</div>
                    </CardContent>
                </Card>
            </div>
        </>
    )
}

export default ShiftStatCardGrid

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { SHIFT } from "@/consts/methods.consts"
import { SHIFT_TAG } from "@/consts/tag.consts"
import { useFrappeGetCall } from "frappe-react-hooks"
import { get } from "lodash"
import { Loader } from "lucide-react"
import { useParams } from "react-router-dom"
import PumpTab from "./PumpTab"
import clsx from "clsx"

const PumpSummaryTab = () => {
    const { id }: any = useParams()

    const swrKey = SHIFT_TAG.GET_PUMP_SUMMARY + id
    const { data: _data, isLoading } = useFrappeGetCall(SHIFT.GET_PUMPS_LIST_FOR_TABS, { id }, id ? swrKey : null)

    const data = get(_data, 'message')

    const tabTriggerMarkup = data?.map((row: any, index: number) => {
        const isDefault: any = (index == 0) ? true : false

        return (
            <TabsTrigger
                key={index}
                className={clsx(
                    row?.pump_details?.sales_invoice != "N/A" ?
                        "bg-green-200 border border-green-600" :
                        "bg-yellow-200 border border-yellow-600",
                )}
                defaultChecked={isDefault}
                value={get(row, 'pump')}>{get(row, 'pump_name')}
            </TabsTrigger>
        )
    })

    const tabsContentMarkup = data?.map((row: any, index: number) => {
        return (
            <TabsContent key={index} value={get(row, 'pump')}>
                <PumpTab shift={id} pump={get(row, 'pump')} />
            </TabsContent>
        )
    })

    if (isLoading) {
        return (
            <div className="h-[55vh] flex items-center justify-center">
                <Loader className="mx-auto animate-spin" />
            </div>
        )
    }

    return (
        <Tabs defaultValue={get(data, [0, 'pump'])}>
            <TabsList className="p-0">
                {tabTriggerMarkup}
            </TabsList>
            {tabsContentMarkup}
        </Tabs>
    )
}

export default PumpSummaryTab
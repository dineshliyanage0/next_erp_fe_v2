import IFrame from "@/components/common/iframe/IFrame"
import PageHeader from "@/components/common/page-header/PageHeader"
import { USER } from "@/consts/methods.consts"
import { useLocalStorage } from "@uidotdev/usehooks"
import { useFrappeGetCall } from "frappe-react-hooks"
import { get } from "lodash"

export const PaymentEntryReport = () => {
    const { data } = useFrappeGetCall(USER.GET)
    const [storeValue] = useLocalStorage('organization_details', '')
    const url = get(storeValue, 'url', '')
    // const url = 'http://127.0.0.1:8000'

    const company = get(data, "message.company", "N/A")

    const src = `${url}/app/query-report/Payment%20Entry%20Report?company=${company}`

    return (
        <div>
            <PageHeader enableBackButton title="Payment Entries Report" subtitle="Accounts" />
            <IFrame src={src} />
        </div>
    )
}
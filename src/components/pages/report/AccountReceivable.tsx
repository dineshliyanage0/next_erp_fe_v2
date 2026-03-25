import IFrame from "@/components/common/iframe/IFrame"
import PageHeader from "@/components/common/page-header/PageHeader"
import { USER } from "@/consts/methods.consts"
import { useLocalStorage } from "@uidotdev/usehooks"
import { useFrappeGetCall } from "frappe-react-hooks"
import { get } from "lodash"

export const AccountReceivable = () => {

    const { data } = useFrappeGetCall(USER.GET)
    const [storeValue] = useLocalStorage('organization_details', '')
    const url = import.meta.env.PROD ? get(storeValue, 'url', '') : import.meta.env.VITE_BASE_URL

    const company = get(data, "message.company", "N/A")

    const src = `${url}/app/query-report/Accounts%20Receivable?company=${company}&party_type=Customer&ageing_based_on=Due+Date&range1=30&range2=60&range3=90&range4=120`

    return (
        <div>
            <PageHeader enableBackButton title="Accounts Receivable Report" subtitle="Accounts" />
            <IFrame src={src} />
        </div>
    )
}
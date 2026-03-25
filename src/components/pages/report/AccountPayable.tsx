import IFrame from "@/components/common/iframe/IFrame"
import PageHeader from "@/components/common/page-header/PageHeader"
import { USER } from "@/consts/methods.consts"
import { useLocalStorage } from "@uidotdev/usehooks"
import { useFrappeGetCall } from "frappe-react-hooks"
import { get } from "lodash"
import { useSearchParams } from "react-router-dom"

export const AccountPayable = () => {

    const { data } = useFrappeGetCall(USER.GET)
    const [storeValue] = useLocalStorage('organization_details', '')
    const [searchParams] = useSearchParams();
    const extraParams = searchParams.toString()
    const company = get(data, "message.company", "N/A")
    const url = import.meta.env.PROD ? get(storeValue, 'url', '') : import.meta.env.VITE_BASE_URL

    const src = `${url}/app/query-report/Accounts%20Payable?company=${company}&${extraParams}`
    console.log(src,'src')

    return (
        <div>
            <PageHeader enableBackButton title="Accounts Payable Report" subtitle="Accounts" />
            <IFrame src={src} />
        </div>
    )
}
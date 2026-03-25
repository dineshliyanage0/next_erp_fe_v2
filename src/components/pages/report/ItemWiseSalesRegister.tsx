import IFrame from "@/components/common/iframe/IFrame"
import PageHeader from "@/components/common/page-header/PageHeader"
import { USER } from "@/consts/methods.consts"
import { useLocalStorage } from "@uidotdev/usehooks"
import { useFrappeGetCall } from "frappe-react-hooks"
import { get } from "lodash"

export const ItemWiseSalesRegister = () => {
    
    const { data } = useFrappeGetCall(USER.GET)
    const [storeValue] = useLocalStorage('organization_details', '')
    const url = import.meta.env.PROD ? get(storeValue, 'url', '') : import.meta.env.VITE_BASE_URL

    const company = get(data, "message.company", "N/A")

    const src = `${url}/app/query-report/Item-wise Sales Register?company=${company}`

    return (
        <div>
            <PageHeader enableBackButton title="Item-wise Sales Register" subtitle="Accounts" />
            <IFrame src={src} />
        </div>
    )
}
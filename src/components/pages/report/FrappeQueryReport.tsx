import IFrame from "@/components/common/iframe/IFrame"
import PageHeader from "@/components/common/page-header/PageHeader"
import { USER } from "@/consts/methods.consts"
import { useLocalStorage } from "@uidotdev/usehooks"
import { useFrappeGetCall } from "frappe-react-hooks"
import { get } from "lodash"
import { useSearchParams } from "react-router-dom"

export const FrappeQueryReport = () => {
    const { data } = useFrappeGetCall(USER.GET)
    const [storeValue] = useLocalStorage('organization_details', '')

    const [params] = useSearchParams()

    const report = params.get("report")
    const title = params.get("title") || "Report"
    const subtitle = params.get("subtitle") || "Fuel Station Management"

    const url = import.meta.env.PROD ? get(storeValue, 'url', '') : import.meta.env.VITE_BASE_URL
    const company = get(data, "message.company", "N/A")
    const src = `${url}/app/query-report/${report}?company=${company}`

    return (
        <div>
            <PageHeader enableBackButton title={title} subtitle={subtitle} />
            <IFrame src={src} />
        </div>
    )
}
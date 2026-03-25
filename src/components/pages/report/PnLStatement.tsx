import IFrame from "@/components/common/iframe/IFrame"
import PageHeader from "@/components/common/page-header/PageHeader"
import { USER } from "@/consts/methods.consts"
import { useLocalStorage } from "@uidotdev/usehooks"
import { useFrappeGetCall } from "frappe-react-hooks"
import { get } from "lodash"

export const PnLStatement = () => {
    const { data } = useFrappeGetCall(USER.GET)
    const [storeValue] = useLocalStorage('organization_details', '')
    const url = import.meta.env.PROD ? get(storeValue, 'url', '') : import.meta.env.VITE_BASE_URL

    const company = get(data, "message.company", "N/A")

    const src = `${url}/app/query-report/Profit%20and%20Loss%20Statement?company=${company}&filter_based_on=Date+Range&selected_view=Report&accumulated_values=1&include_default_book_entries=1`

    return (
        <div>
            <PageHeader enableBackButton title="Profit and Loss Statement" subtitle="Accounts" />
            <IFrame src={src} />
        </div>
    )
}
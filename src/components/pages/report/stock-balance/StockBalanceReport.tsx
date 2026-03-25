import IFrame from "@/components/common/iframe/IFrame";
import PageHeader from "@/components/common/page-header/PageHeader.tsx";
import { USER } from "@/consts/methods.consts.ts";
import { useLocalStorage } from "@uidotdev/usehooks";
import { useFrappeGetCall } from "frappe-react-hooks";
import { get } from "lodash";

const StockBalanceReport = () => {
    const { data } = useFrappeGetCall(USER.GET)
    const [storeValue] = useLocalStorage('organization_details', '')
    const url = import.meta.env.PROD ? get(storeValue, 'url', '') : import.meta.env.VITE_BASE_URL

    const company = get(data, "message.company", "N/A")

    const src = `${url}/app/query-report/Stock Balance?company=${company}`

    return (
        <div>
            <PageHeader enableBackButton title="Stock Balance" subtitle="Accounts" />
            <IFrame src={src} />
        </div>
    )
}

export default StockBalanceReport
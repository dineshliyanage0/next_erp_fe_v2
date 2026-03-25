import IFrame from "@/components/common/iframe/IFrame"
import PageHeader from "@/components/common/page-header/PageHeader"
import { useLocalStorage } from "@uidotdev/usehooks"
import { get } from "lodash"

const TrialBalanceReport = () => {
    const [storeValue] = useLocalStorage('organization_details', '')
    const url = import.meta.env.PROD ? get(storeValue, 'url', '') : import.meta.env.VITE_BASE_URL

    const src = `${url}/app/query-report/Trial%20Balance`

    return (
        <div>
            <PageHeader enableBackButton title="Trial Balance Report" subtitle="Accounts" />
            <IFrame src={src} />
        </div>
    )
}

export default TrialBalanceReport
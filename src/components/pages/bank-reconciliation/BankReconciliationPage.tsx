import IFrame from "@/components/common/iframe/IFrame"
import PageHeader from "@/components/common/page-header/PageHeader"
import { useLocalStorage } from "@uidotdev/usehooks"
import { get } from "lodash"

export const BankReconciliationPage = () => {
    const [storeValue] = useLocalStorage('organization_details', '')
    const url = import.meta.env.PROD ? get(storeValue, 'url', '') : import.meta.env.VITE_BASE_URL

    const src = `${url}/app/bank-reconciliation-tool/Bank%20Reconciliation%20Tool`

    return (
        <div>
            <PageHeader enableBackButton title="Bank Reconciliation" subtitle="Accounts" />
            <IFrame src={src} type="new_entry" />
        </div>
    )
}
import IFrame from "@/components/common/iframe/IFrame"
import PageHeader from "@/components/common/page-header/PageHeader"
import { useLocalStorage } from "@uidotdev/usehooks"
import { get } from "lodash"

export const PaymentReconciliation = () => {
    const [storeValue] = useLocalStorage('organization_details', '')
    const url = import.meta.env.PROD ? get(storeValue, 'url', '') : import.meta.env.VITE_BASE_URL

    const src = `${url}/app/payment-reconciliation/Payment Reconciliation`

    return (
        <div>
            <PageHeader enableBackButton title="Payment Reconciliation" subtitle="Accounts" />
            <IFrame src={src} type="new_entry" />
        </div>
    )
}
import IFrame from "@/components/common/iframe/IFrame";
import PageHeader from "@/components/common/page-header/PageHeader.tsx";
import { USER } from "@/consts/methods.consts.ts";
import { useLocalStorage } from "@uidotdev/usehooks";
import { useFrappeGetCall } from "frappe-react-hooks";
import { get } from "lodash";

const StockLedgerReport = () => {

    const { data } = useFrappeGetCall(USER.GET)
    const [storeValue] = useLocalStorage('organization_details', '')
    const url = import.meta.env.PROD ? get(storeValue, 'url', '') : import.meta.env.VITE_BASE_URL

    const company = get(data, "message.company", "N/A")

    const src = `${url}/app/query-report/Stock Ledger?company=${company}`

    return (
        <div>
            <PageHeader enableBackButton title="Stock Ledger" subtitle="Accounts" />
            <IFrame src={src} />
        </div>
    )
}

const voucherType: any = {
    "Stock Entry": "stock-transfer",
    "Stock Reconciliation": "stock-reconciliation",
    "Purchase Receipt": "purchase-receipt",
    "Sales Invoice": "invoice"
}

export default StockLedgerReport
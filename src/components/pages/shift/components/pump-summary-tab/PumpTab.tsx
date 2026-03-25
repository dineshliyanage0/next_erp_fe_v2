import { Panel } from "@/components/common/panel/Panel"
import TupleCard from "@/components/common/tuple-card/TupleCard"
import TupleCardLine from "@/components/common/tuple-card/TupleCardLine"
import { SHIFT } from "@/consts/methods.consts"
import { SHIFT_TAG } from "@/consts/tag.consts"
import { currencyFormatter, stringIsEmpty } from "@/utils/utils"
import { useFrappeGetCall } from "frappe-react-hooks"
import { get } from "lodash"
import { useNavigate } from "react-router-dom"
import SalesInvoiceDataTable from "./SalesInvoiceDataTable"

const PumpTab = ({ shift, pump }: any) => {
    const navigate = useNavigate()

    const swrKey = SHIFT_TAG.GET_PUMP_WISE_TUPLE_CARD_VALUES + pump

    const { data: _data, isLoading, isValidating } = useFrappeGetCall(
        SHIFT.GET_PUMP_TUPLE_VALUES_FOR_PUMP_TAB,
        { shift, pump },
        swrKey,
        { revalidateIfStale: true }
    )

    const loading = isLoading || isValidating
    const data = get(_data, 'message')

    const calculateDiff = () => {
        return (parseFloat(get(data, 'out_reading')) - parseFloat(get(data, 'in_reading'))).toFixed(2) || 0
    }

    const status = data?.sales_invoice ? 'Closed' : 'Open'
    const statusColor = data?.sales_invoice ? 'green' : 'yellow'

    return (
        <>
            <div className="grid grid-cols-2 gap-3">
                <TupleCard isLoading={loading} title="Shift Related Information">
                    <TupleCardLine
                        type="badge"
                        colorSchema={statusColor}
                        valuePosition="end"
                        title="Status"
                        value={status} />
                    <TupleCardLine valuePosition="end" title="Pumper" type="link" onLinkClick={() => {
                        navigate(`/app/pumpers/${data?.pumper}`)
                    }} value={stringIsEmpty(get(data, 'pumper_name'))} />
                    <TupleCardLine valuePosition="end" title="Cash Paid" value={currencyFormatter(get(data, 'cash_paid'))} />
                    <TupleCardLine valuePosition="end" type="link" onLinkClick={() => { navigate(`/app/invoice/${data?.sales_invoice}`) }} title="Shift Invoice" value={stringIsEmpty(get(data, 'sales_invoice'))} />
                    <TupleCardLine valuePosition="end" title="Interim Allocation" value={currencyFormatter(get(data, 'interim_allocation'))} />
                    <TupleCardLine valuePosition="end" title="Credit Total" value={currencyFormatter(get(data, 'outstanding'))} />
                </TupleCard>
                <TupleCard isLoading={loading} title="Pump Reading Information">
                    <TupleCardLine valuePosition="end" title="In Reading" value={stringIsEmpty(get(data, 'in_reading'))} />
                    <TupleCardLine valuePosition="end" title="Out Reading" value={get(data, 'out_reading')} />
                    <TupleCardLine valuePosition="end" title="Meter Diff" value={calculateDiff() as any} />
                    <TupleCardLine valuePosition="end" title="Tested Total" value={`${get(data, 'tested_total')}L`} />


                    <TupleCardLine valuePosition="end" title="Pumped Total - Shift" value={`${get(data, 'shift_pumped_total')}L`} />
                    <TupleCardLine valuePosition="end" title="Pumped Total - Invoiced" value={`${get(data, 'other_pumped_total')}L`} />
                    <TupleCardLine valuePosition="end" title="Total Pumped" value={`${get(data, 'pumped_total')}L`} />

                </TupleCard>
                {/* <TupleCard isLoading={loading} title="Transaction Information"> */}
                {/* <TupleCardLine valuePosition="end" title="Credit Invoice Total" value={currencyFormatter(get(data, 'total_credit_invoices'))} /> */}
                {/* <TupleCardLine valuePosition="end" title="Total Payments" value={currencyFormatter(get(data, 'total_payment'))} /> */}
                {/* <TupleCardLine valuePosition="end" title="Total Card Payments" value={currencyFormatter(get(data, 'total_card_payments'))} /> */}
                {/* <TupleCardLine valuePosition="end" title="Invoice Count" value={(get(data, 'total_invoice_count'))} /> */}

                {/* </TupleCard> */}
            </div>
            <Panel title="Sales Invoices">
                <SalesInvoiceDataTable shift={shift} pump={pump} />
            </Panel>
        </>
    )
}

export default PumpTab
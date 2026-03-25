import { Panel } from "@/components/common/panel/Panel"
import TupleCard from "@/components/common/tuple-card/TupleCard"
import TupleCardLine from "@/components/common/tuple-card/TupleCardLine"
import { COMMON } from "@/consts/methods.consts"
import { useFrappeGetCall } from "frappe-react-hooks"
import { get } from "lodash"
import { useEffect } from "react"
import { useNavigate } from "react-router-dom"

interface StockReconInformation {
    date: string | undefined;
    onChange?: (data: Object | null | undefined) => void;
    parentLoading?: boolean
}

const StockReconciliationInformation = ({ date, onChange, parentLoading }: StockReconInformation) => {
    const navigate = useNavigate();
    const { data: _stockReconData, isLoading } = useFrappeGetCall(COMMON.GET_STOCK_REC_DETAILS_REPORT, {
        date
    }, date ? `stock-rec-${date}` : null, { revalidateIfStale: true })

    const tupleLoading = parentLoading || isLoading

    const stockReconData = get(_stockReconData, 'message')
    const floorStockRecon = get(stockReconData, 'floor')
    const ceilingStockRecon = get(stockReconData, 'ceiling')

    const stringifyData = JSON.stringify(stockReconData)

    useEffect(() => {

        if (onChange && typeof (onChange) == 'function') {
            onChange(stockReconData)
        }

    }, [stringifyData])


    return (
        <div className="grid grid-cols-2 gap-3 mt-3">
            <TupleCard isLoading={tupleLoading} title="FLOOR STOCK RECONCILIATION INFORMATION">
                <TupleCardLine type={get(floorStockRecon, 'name') ? 'link' : 'text'} onLinkClick={() => {
                    navigate(`/app/stock-reconciliation/${get(floorStockRecon, 'name', 'N/A')}`)
                }} title="Recon. Number"
                    value={get(floorStockRecon, 'name', 'N/A')} />
                <TupleCardLine title="Recon. Date"
                    value={get(floorStockRecon, 'posting_date', 'N/A')} />
                <TupleCardLine title="Recon. Time"
                    value={get(floorStockRecon, 'posting_time', 'N/A')} />
            </TupleCard>
            <TupleCard isLoading={tupleLoading} title="CEILING STOCK RECONCILIATION INFORMATION">
                <TupleCardLine type={get(ceilingStockRecon, 'name') ? 'link' : 'text'} onLinkClick={() => {
                    navigate(`/app/stock-reconciliation/${get(ceilingStockRecon, 'name', 'N/A')}`)
                }} title="Recon. Number"
                    value={get(ceilingStockRecon, 'name', 'N/A')} />
                <TupleCardLine title="Recon. Date"
                    value={get(ceilingStockRecon, 'posting_date', 'N/A')} />
                <TupleCardLine title="Recon. Time"
                    value={get(ceilingStockRecon, 'posting_time', 'N/A')} />
            </TupleCard>
        </div>
    )
}

export default StockReconciliationInformation
import { FormikProps } from "formik"
import { get } from "lodash"
import { useCallback, useEffect, useMemo } from "react"
import { toast } from "sonner"

import { Panel } from "@/components/common/panel/Panel"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { BADGE_CLASSES, currencyFormatter, getNumber, stringIsEmpty } from "@/utils/utils"
import { ArrowRightCircle } from "lucide-react"
import { useNavigate } from "react-router-dom"


interface AllocationLine {
    name: string
    purchase_invoice: string
    remarks?: string
    posting_date?: string
    grand_total: number | string
    outstanding_amount: number | string
    allocated_amount?: number | string
    status?: string
    supplier_reference?: any
}

interface FormValues {
    allocations: AllocationLine[]
    amount: number | string
    allocated_amount: number
    unallocated_amount: number
}

interface ReferenceDocumentSectionProps {
    parentFormik: FormikProps<FormValues>
}


const ReferenceDocumentSection = ({
    parentFormik,
}: ReferenceDocumentSectionProps) => {

    const navigate = useNavigate()
    const allocations: AllocationLine[] = get(parentFormik, "values.allocations", [])
    const paymentAmount = getNumber(get(parentFormik, "values.amount", 0))
    const docstatus: any = get(parentFormik, 'values.docstatus')
    const disableInputFileds = docstatus != 0

    const totalAllocatedAmount = allocations.reduce((total, line) => total + getNumber(line.allocated_amount ?? 0), 0)
    const unallocatedAmount = paymentAmount - totalAllocatedAmount

    const handleAllocation = useCallback(
        (line: AllocationLine, value: string) => {
            const numValue = getNumber(value)
            const index = allocations.findIndex((ref) => ref.purchase_invoice === line.purchase_invoice)

            if (index === -1) return

            if (numValue > getNumber(line.outstanding_amount)) {
                toast.warning("Allocated amount can't be greater than the outstanding amount")
                return
            }

            const currentLineAllocation = getNumber(allocations[index].allocated_amount ?? 0)
            const projectedTotal = totalAllocatedAmount - currentLineAllocation + numValue

            if (projectedTotal > paymentAmount) {
                toast.warning("Total allocated amount can't exceed the payment amount")
                return
            }

            const updatedAllocations = [...allocations]
            updatedAllocations[index] = { ...updatedAllocations[index], allocated_amount: numValue || '' }
            parentFormik.setFieldValue("allocations", updatedAllocations)
        },
        [allocations, totalAllocatedAmount, paymentAmount, parentFormik]
    )

    useEffect(() => {
        parentFormik.setFieldValue("allocated_amount", totalAllocatedAmount)
        parentFormik.setFieldValue("unallocated_amount", unallocatedAmount)
    }, [totalAllocatedAmount, unallocatedAmount])

    const onLinkclick = (doc: any) => {
        navigate(`/app/purchase-invoice/${doc}`)
    }

    const height = docstatus == 0 ? `!h-[calc(100vh-410px)]` : `!h-[calc(100vh-460px)]`

    return (
        <div className="grid grid-cols-7 mt-3 gap-3">
            <div className="col-span-7">
                <Panel classNames={` ${height} overflow-y-auto relative`}>
                    <Table>
                        <TableHeader className="sticky top-0 bg-background z-10">
                            <TableRow>
                                <TableHead>No.</TableHead>
                                <TableHead>Invoice No.</TableHead>
                                <TableHead>Supplier Reference</TableHead>
                                <TableHead className="text-center">Remarks</TableHead>
                                <TableHead className="text-center">Posting Date</TableHead>
                                <TableHead className="text-right">Grand Total</TableHead>
                                <TableHead className="text-right">Outstanding</TableHead>
                                <TableHead className="text-right">Allocated Amount</TableHead>
                                {Boolean(disableInputFileds && docstatus == 1) && <TableHead className="text-right">Status</TableHead>}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {allocations.map((line, i) => (
                                <TableRow key={line.name}>
                                    <TableCell>{i + 1}</TableCell>
                                    <TableCell className="font-medium">
                                        {disableInputFileds ?
                                            <div onClick={() => onLinkclick(line?.purchase_invoice)}
                                                className={'flex items-center gap-1 hover:text-orange-500 transition-colors cursor-pointer'}>
                                                <ArrowRightCircle className="h-4 min-w-4 text-orange-500" />
                                                {line.purchase_invoice}
                                            </div> :
                                            line.purchase_invoice
                                        }
                                    </TableCell>
                                    <TableCell className="text-center">{stringIsEmpty(line?.supplier_reference)}</TableCell>
                                    <TableCell className="text-center">{stringIsEmpty(line?.remarks as any)}</TableCell>
                                    <TableCell className="text-center">{line.posting_date}</TableCell>
                                    <TableCell className="text-right">
                                        {currencyFormatter(getNumber(line.grand_total))}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        {currencyFormatter(getNumber(line.outstanding_amount))}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Input
                                            disabled={disableInputFileds}
                                            className="w-[120px] text-right ml-auto"
                                            type="number"
                                            min={0}
                                            max={getNumber(line.outstanding_amount)}
                                            value={line.allocated_amount ?? 0}
                                            onChange={(e) => handleAllocation(line, e.target.value)}
                                            onFocus={(e) => e.target.select()}
                                        />
                                    </TableCell>
                                    {Boolean(disableInputFileds && docstatus == 1) && <TableCell className="text-right">
                                        <Badge className={`${BADGE_CLASSES[get(line, 'status') == "Reconciled" ? "green" : 'red']} my-0 py-0`}> {line?.status || ' N/A'}</Badge>

                                    </TableCell>}
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </Panel>
            </div>
        </div>
    )
}

export default ReferenceDocumentSection
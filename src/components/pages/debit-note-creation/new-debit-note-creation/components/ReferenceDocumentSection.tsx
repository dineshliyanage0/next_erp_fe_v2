import { useEffect } from "react"
import { get } from "lodash"
import { toast } from "sonner"

import { Panel } from "@/components/common/panel/Panel"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { currencyFormatter, getNumber, stringIsEmpty } from "@/utils/utils"


export const ReferenceDocumentSection = ({
    references = [],
    parentFormik,
    setReferences,
}: any) => {

    const paymentAmount = getNumber(get(parentFormik, "values.amount", 0))

    const getTotalAllocatedAmount = (): number => {
        return references.reduce((total: any, line: any) => total + getNumber(line?.allocated_amount || 0), 0)
    }

    const allotedAmount = getTotalAllocatedAmount()
    const unallocatedAmount = paymentAmount - allotedAmount

    const handleAllocation = (line: any, value: string) => {
        const numValue = getNumber(value)
        const index = references.findIndex((ref: any) => ref.purchase_invoice === line.purchase_invoice)

        if (index === -1) return
        if (numValue > getNumber(line.outstanding_amount)) {
            toast.warning("Allocated amount can't be greater than the outstanding amount")
            return
        }

        const currentLineAllocation = getNumber(references[index]?.allocated_amount || 0)
        const projectedTotal = allotedAmount - currentLineAllocation + numValue

        if (projectedTotal > paymentAmount) {
            toast.warning("Total allocated amount can't exceed the payment amount")
            return
        }

        setReferences((prev: any) => {
            const copy = [...prev]
            copy[index] = { ...copy[index], allocated_amount: numValue ? numValue : '' }
            return copy
        })
    }

    useEffect(() => {
        parentFormik.setFieldValue("allocated_amount", allotedAmount)
        parentFormik.setFieldValue("unallocated_amount", unallocatedAmount)
    }, [references])

    return (
        <div className="grid grid-cols-7 mt-3 gap-3">
            <div className="col-span-7">
                <Panel classNames="!h-[calc(100vh-420px)] overflow-y-auto relative">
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
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {references.map((line: any, i: number) => (
                                <TableRow key={line.name}>
                                    <TableCell>{i + 1}</TableCell>
                                    <TableCell className="font-medium">{line.purchase_invoice}</TableCell>
                                    <TableCell className="text-center">{stringIsEmpty(line?.supplier_reference)}</TableCell>
                                    <TableCell className="text-center">{stringIsEmpty(line.remarks)}</TableCell>
                                    <TableCell className="text-center">{line.posting_date}</TableCell>
                                    <TableCell className="text-right">
                                        {currencyFormatter(getNumber(line.grand_total))}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        {currencyFormatter(getNumber(line.outstanding_amount))}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Input
                                            className="w-[120px] text-right ml-auto"
                                            type="number"
                                            min={0}
                                            max={getNumber(line.outstanding_amount)}
                                            value={line.allocated_amount}
                                            onChange={(e) => handleAllocation(line, e.target.value)}
                                            onFocus={(e) => e.target.select()}
                                        />
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </Panel>
            </div>
        </div>
    )
}
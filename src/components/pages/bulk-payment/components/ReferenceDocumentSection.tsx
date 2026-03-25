import { Panel } from "@/components/common/panel/Panel"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { IReferenceDocument } from "../BulkPaymentPage"
import { Input } from "@/components/ui/input"
import { currencyFormatter, getNumber } from "@/utils/utils"
import { get } from "lodash"
import TupleCard from "@/components/common/tuple-card/TupleCard"
import TupleCardLine from "@/components/common/tuple-card/TupleCardLine"

interface ReferenceDocumentSectionProps {
    references: IReferenceDocument[];
    setReferences: any;
    parentFormik: any;
}

export const ReferenceDocumentSection = ({ references = [], parentFormik, setReferences }: ReferenceDocumentSectionProps) => {

    const handleAllocation = (line: IReferenceDocument, value: any) => {
        const index = references.findIndex((ref: IReferenceDocument) => ref.voucher_no === line.voucher_no)
        setReferences((prev: IReferenceDocument[]) => {
            const copy = [...prev]
            copy[index]["allocated_amount"] = getNumber(value)
            return copy
        })
    }

    const getTotalAllocatedAmount = () => {
        let total = 0;

        references.forEach((line: IReferenceDocument) => {
            total += getNumber(line?.allocated_amount || 0)
        })

        return getNumber(total);
    }

    return (
        <div className="grid grid-cols-6 mt-3 gap-3">
            <div className="col-span-4">
                <div>
                    <Panel classNames="!h-[calc(100vh-394px)] overflow-y-auto relative">
                        <Table>
                            <TableHeader className="static top-0 left-0 right-0">
                                <TableRow>
                                    <TableHead className="">No.</TableHead>
                                    <TableHead>Invoice No.</TableHead>
                                    <TableHead className="text-center">Customer Ref.</TableHead>
                                    <TableHead className="text-center">Posting Date</TableHead>
                                    <TableHead className="text-right">Grand Total</TableHead>
                                    <TableHead className="text-right">Outstanding</TableHead>
                                    <TableHead className="text-right">Allocated Amount</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {references.map((line: IReferenceDocument, i: number) => (
                                    <TableRow key={line.voucher_no}>
                                        <TableCell className="font-medium">{i + 1}</TableCell>
                                        <TableCell className="font-medium">{get(line, "voucher_no")}</TableCell>
                                        <TableCell className="font-medium text-center">{get(line, "customer_reference")}</TableCell>
                                        <TableCell className="font-medium text-center">{get(line, "posting")}</TableCell>
                                        <TableCell className="font-medium text-end">{currencyFormatter(getNumber(get(line, "invoice_amount")))}</TableCell>
                                        <TableCell className="font-medium text-end">{currencyFormatter(getNumber(get(line, "outstanding_amount")))}</TableCell>
                                        <TableCell className="font-medium text-end float-end">
                                            <Input
                                                className="w-[150px] text-end"
                                                defaultValue={get(line, "allocated_amount", "0") || "0"}
                                                type="number"
                                                value={get(line, "allocated_amount", "0") || ""}
                                                onChange={(e: any) => {
                                                    handleAllocation(line, e.target.value)
                                                }} />
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </Panel>
                </div>
            </div>

            <div className="col-span-2">
                <TupleCard>
                    <TupleCardLine
                        title="Total Allocated Amount"
                        valuePosition="end"
                        valueClassName="font-bold"
                        value={currencyFormatter(getTotalAllocatedAmount())} />

                    <TupleCardLine
                        title="Unallocated Amount"
                        valuePosition="end"
                        valueClassName="font-bold"
                        value={currencyFormatter(getNumber(parentFormik.values.paid_amount) - getTotalAllocatedAmount())} />
                </TupleCard>
            </div>
        </div>
    )
}
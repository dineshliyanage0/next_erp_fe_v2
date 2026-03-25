import FormCheckBox from "@/components/common/form-components/FormCheckBox";
import FormInput from "@/components/common/form-components/FormInput";
import { UseDisclosureProps } from "@/components/hooks/useDisclosure";
import { getNumber, htmlSanitizer } from "@/components/libs/libs";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import { BULK_PAYMENTS } from "@/consts/methods.consts";
import { useFormik } from "formik";
import { useFrappePostCall } from "frappe-react-hooks";
import { cloneDeep, get } from "lodash";
import { LoaderIcon } from "lucide-react";
import moment from "moment";
import { useEffect } from "react";
import { toast } from "sonner";
import * as Yup from "yup";
import { IReferenceDocument } from "../SupplierPaymentPage";

interface GetOutstandingInvoicesDialogProps {
    disclosure: UseDisclosureProps;
    setReferences: any;
    parentFormik: any;
    partyInfo: any;
}

const GetOutstandingPurchaseInvoicesDialog = ({ disclosure, setReferences, parentFormik, partyInfo }: GetOutstandingInvoicesDialogProps) => {
    const { call, loading } = useFrappePostCall(BULK_PAYMENTS.GET_OUTSTANDING_INVOICES_FOR_SUPPLIERS)

    const formik = useFormik({
        initialValues: {
            from_posting_date: moment().subtract(30, 'days').format('YYYY-MM-DD'),
            to_posting_date: moment().format('YYYY-MM-DD'),
            outstanding_amt_less_than: 0,
            outstanding_amt_greater_than: 0,
            allocate_payment_amount: 1
        },
        validationSchema: Yup.object({
            from_posting_date: Yup.string().required("From Date is required"),
            to_posting_date: Yup.string().required("To Date is required"),
            outstanding_amt_less_than: Yup.number().typeError('only numbers are allowed'),
            outstanding_amt_greater_than: Yup.number().typeError('only numbers are allowed'),
        }),
        onSubmit: async (val: any) => {
            try {
                const args = {
                    "posting_date": get(parentFormik, "values.posting_date"),
                    "party": partyInfo["party_name"],
                    "party_account": partyInfo["party_account"],
                    "from_posting_date": val.from_posting_date,
                    "to_posting_date": val.to_posting_date,
                    "outstanding_amt_greater_than": getNumber(val.outstanding_amt_greater_than),
                    "outstanding_amt_less_than": getNumber(val.outstanding_amt_less_than),
                    "allocate_payment_amount": val?.allocate_payment_amount ? 1 : 0,
                }

                const res = await call(args)

                const data = get(res, 'message', []) || []
                let copy = cloneDeep(data)

                if (val?.allocate_payment_amount) {
                    const paidAmount = getNumber(parentFormik.values["paid_amount"])

                    setReferences([])

                    copy.forEach((line: IReferenceDocument) => {
                        let totalAllocation = 0;

                        copy.forEach((l: IReferenceDocument) => {
                            totalAllocation += getNumber(l.allocated_amount || 0)
                        })

                        const allocation = getNumber(line.outstanding_amount)

                        if (val.allocate_payment_amount && (totalAllocation < paidAmount)) {
                            const index = data.findIndex((ref: IReferenceDocument) => ref.voucher_no === line.voucher_no)
                            const remaining = (paidAmount - totalAllocation)

                            if ((allocation + totalAllocation) > paidAmount) {
                                copy[index]["allocated_amount"] = truncateToTwoDecimals(remaining)
                            } else {
                                copy[index]["allocated_amount"] = truncateToTwoDecimals(allocation)
                            }
                        }
                    })
                }

                setReferences(copy)

                disclosure.onClose()
            } catch (error: any) {
                const er = JSON.parse(htmlSanitizer(get(JSON.parse(error._server_messages), "0", "An error occurred")))
                toast.error(er?.message || "An error occurred", { duration: 5000, dismissible: true })
            }
        }
    })

    useEffect(() => {
        if (!disclosure.isOpen) {
            formik.resetForm();
        }
    }, [disclosure.isOpen])

    return (
        <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen}>
            <DialogContent className="max-w-[600px]">
                <DialogHeader>
                    <DialogTitle>Filters</DialogTitle>
                    <DialogDescription>
                        Filter outstanding invoices based on posting date and amount
                    </DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-1 gap-3 pt-3">
                    <div>
                        <p className="font-semibold mb-2">Posting Date</p>
                        <div title="Posting Date" className="grid grid-cols-2 gap-3">
                            <FormInput type="date" label="From Date" name="from_posting_date" formik={formik} isRequired />
                            <FormInput type="date" label="To Date" name="to_posting_date" formik={formik} isRequired />
                        </div>
                    </div>

                    <div className="my-4">
                        <p className="font-semibold mb-2">Outstanding Amount</p>
                        <div title="Outstanding Amount" className="grid grid-cols-2 gap-3">
                            <FormInput type="number" label="Grater Than Amount" name="outstanding_amt_greater_than" formik={formik} />
                            <FormInput type="number" label="Less Than Amount" name="outstanding_amt_less_than" formik={formik} />
                        </div>
                    </div>

                    <FormCheckBox label="Allocate Payment Amount" name="allocate_payment_amount" formik={formik} />
                </div>
                <DialogFooter className="gap-3">
                    <Button disabled={loading} onClick={disclosure.onClose} variant={'secondary'} type="submit">Cancel</Button>
                    <Button disabled={loading} onClick={formik.submitForm} className="flex gap-2" type="submit">
                        {loading && <LoaderIcon className="animate-spin" />}
                        Get Outstanding Invoices
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>

    );
};

export default GetOutstandingPurchaseInvoicesDialog;

const truncateToTwoDecimals = (num: number): number => {
    if (!Number.isFinite(num)) return num
    let truncatedDecimal:any =  num.toFixed(2)
    truncatedDecimal = parseFloat(truncatedDecimal)
    return truncatedDecimal
};
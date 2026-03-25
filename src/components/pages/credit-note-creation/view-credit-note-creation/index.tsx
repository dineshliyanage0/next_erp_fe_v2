import FormInput from "@/components/common/form-components/FormInput"
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown"
import FormTextArea from "@/components/common/form-components/FormTextArea"
import MessageBox from "@/components/common/message-box/MessageBox"
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader"
import { Panel } from "@/components/common/panel/Panel"
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog"
import { useObjChange } from "@/components/hooks/useObjChange"
import { useSwrKey } from "@/components/hooks/useSwrKey"
import { Button } from "@/components/ui/button"
import { COMMON, CREDIT_NOTE_CREATION } from "@/consts/methods.consts"
import { docStatusColorSchemaV2, docStatusMapper } from "@/consts/schema.consts"
import { CREDIT_NOTE_CREATION_TAG, SALES_INVOICE_TAG } from "@/consts/tag.consts"
import { frappeErrorHandlerV2, getNumber } from "@/utils/utils"
import { useFormik } from "formik"
import { keyInvalidator, useFrappeGetCall, useFrappePostCall, useFrappeUpdateDoc } from "frappe-react-hooks"
import { get, isEmpty } from "lodash"
import { Loader } from "lucide-react"
import { useCallback, useEffect, useMemo } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { toast } from "sonner"
import * as Yup from "yup"
import ReferenceDocumentSection from "./components/ReferenceDocumentSection"

const EXCLUDED_KEYS = ["allocated_amount", "unallocated_amount"]
const ALLOCATION_TRIGGER_FIELDS = ["party", "amount", "from_date", "to_date"] as const

const validationSchema = Yup.object({
    party: Yup.string().required("Party is required"),
    posting_date: Yup.string().required("Posting date is required"),
    amount: Yup.string().required("Amount account is required"),
})

export const ViewCreditNoteCreation = () => {
    const navigate = useNavigate()
    const { id }: any = useParams()
    const swrKey: any = useSwrKey(CREDIT_NOTE_CREATION_TAG.GET, id)
    const { updateDoc, loading: updating } = useFrappeUpdateDoc()
    const { showConfirmationDialog } = useConfirmationDialog()

    const { call: getOutstandingInvoicesCall, loading } = useFrappePostCall(CREDIT_NOTE_CREATION.GET_OUTSTANDING_INVOICES_FOR_CUSTOMERS)
    const { data: _data, isLoading: pageLoading } = useFrappeGetCall(CREDIT_NOTE_CREATION.GET, { id }, swrKey)
    const data = get(_data, 'message', {})

    const formik = useFormik({
        initialValues: {},
        validationSchema,
        onSubmit(val: any) {
            const totalAllocations = get(val, 'allocations', [])
                ?.reduce((total: any, line: any) => total + getNumber(line.allocated_amount ?? 0), 0)

            if (totalAllocations < get(val, 'amount')) {
                toast.error('The total credit note amount must be fully allocated. Processing cannot continue with any unallocated amount.')
                return
            }

            if (totalAllocations > get(val, 'amount')) {
                toast.error(`The total allocated amount cannot be greater than the decreditbit note amount.`)
                return
            }

            toast.promise(updateDoc('Credit Note Creation', id, { ...val }), {
                loading: 'Saving...',
                error: (error: any) => frappeErrorHandlerV2(error),
                success() {
                    keyInvalidator([swrKey, CREDIT_NOTE_CREATION_TAG.LIST])
                    return "Credit note creation has been updated successfully."
                },
            })
        }
    })

    const docstatus: number = get(data, 'docstatus')
    const disableInputFileds = docstatus !== 0
    const allocations = get(formik, 'values.allocations', [])
    const { from_date, to_date, party, amount } = formik.values as any
    const isOutstandingFetchable = Boolean(from_date && to_date && party && amount > 0)

    const filterDocKeys = useCallback((obj: Record<string, any>) =>
        Object.fromEntries(
            Object.entries(obj).filter(([k]) => !k.endsWith("_meta") && !EXCLUDED_KEYS.includes(k))
        ), [])

    const { isChanged, setInitialObj } = useObjChange(filterDocKeys(formik.values))

    useEffect(() => {
        if (!isEmpty(data)) {
            formik.setValues(data)
            setInitialObj(filterDocKeys(data))
        }
    }, [data])

    useEffect(() => {
        if (isEmpty(data) || isEmpty(formik.values)) return
        const hasChanged = ALLOCATION_TRIGGER_FIELDS.some(
            (field) => get(data, field) != get(formik.values, field)
        )

        if (hasChanged) {
            formik.setFieldValue('allocations', [])
        }
    }, [from_date, to_date, party])

    const getOutstandinginvoices = () => {
        toast.promise(getOutstandingInvoicesCall(formik.values), {
            loading: "Loading...",
            error: (error: Error) => frappeErrorHandlerV2(error),
            success(res) {
                formik.setFieldValue('allocations', get(res, 'message', []))
                return "Outstanding sales invoices are loaded"
            }
        })
    }

    const onSubmitHandler = () => showConfirmationDialog({
        onConfirm: () => {
            toast.promise(updateDoc('Credit Note Creation', id, { docstatus: 1 }), {
                loading: "Submitting...",
                error: (error: Error) => frappeErrorHandlerV2(error),
                success() {
                    keyInvalidator([CREDIT_NOTE_CREATION_TAG.LIST, SALES_INVOICE_TAG.LIST, 'sales-invoice-view', swrKey])
                    return "Document submitted and a credit note is created successfully"
                }
            })
        },
        description: `Are you sure!, You want to submit this document?`
    })

    const onCancelHandler = () => showConfirmationDialog({
        onConfirm: () => {
            toast.promise(updateDoc('Credit Note Creation', id, { docstatus: 2 }), {
                loading: "Cancelling...",
                error: (error: Error) => frappeErrorHandlerV2(error),
                success() {
                    keyInvalidator([CREDIT_NOTE_CREATION_TAG.LIST, 'sales-invoice-view', swrKey])
                    return "Document Cancelled successfully"
                }
            })
        },
        description: `Are you sure!, You want to cancel this document?`
    })

    const pageActions: PageHeaderActions = useMemo(() => [
        {
            text: "Save",
            onClick: formik.submitForm,
            buttonVariant: "default",
            hide: !isChanged || ![0].includes(docstatus),
            isDisabled: loading || updating
        },
        {
            text: "Submit",
            onClick: onSubmitHandler,
            buttonVariant: "default",
            hide: isChanged || ![0].includes(docstatus),
            isDisabled: loading || updating
        },
        {
            text: "Cancel",
            onClick: onCancelHandler,
            buttonVariant: "destructive",
            hide: [0, 2].includes(docstatus),
            isDisabled: loading || updating

        },
    ], [isChanged, docstatus, loading, updating])


    if (pageLoading) {
        return (
            <>
                <PageHeader enableBackButton title={'CN-DOC-#####'} subtitle="Credit Note Tool" />
                <div className=" flex justify-center items-center h-[500px]">
                    <Loader className="h-6 mt-0.5 w-6 animate-spin" />
                </div>
            </>
        )
    }
    return (
        <div>
            <PageHeader status={get(docStatusMapper, get(data, 'docstatus'))} enableBackButton title={id} actions={pageActions} subtitle="Credit Note Tool" statusColorSchema={get(docStatusColorSchemaV2, get(docStatusMapper, get(data, 'docstatus')))} />

            {
                Boolean(disableInputFileds && get(data, 'credit_note') && get(data, 'docstatus') == 1) && (
                    <MessageBox type="success">
                        <p>
                            A credit note has been created for the corresponding transactions.
                            View details:
                            <span onClick={
                                () => {
                                    navigate(`/app/invoice-return/${get(data, 'credit_note')}`)
                                }
                            } className="ml-1 font-bold cursor-pointer underline">
                                {get(data, 'credit_note')}
                            </span>
                        </p>
                    </MessageBox>
                )
            }
            {
                Boolean(disableInputFileds && get(data, 'credit_note') && get(data, 'docstatus') == 2) && (
                    <MessageBox type="warning">
                        <p>
                            The related credit note has been cancelled for the corresponding transactions.
                            View details:
                            <span onClick={
                                () => {
                                    navigate(`/app/invoice-return/${get(data, 'credit_note')}`)
                                }
                            } className="ml-1 font-bold cursor-pointer underline">
                                {get(data, 'credit_note')}
                            </span> (Cancelled)
                        </p>
                    </MessageBox>
                )
            }

            <div className="grid grid-cols-10 gap-3">
                <div className="col-span-3">
                    <Panel classNames="grid grid-cols-2 gap-3 h-[145px]" title="Purchase Invoice Filter Range">
                        <FormInput isDisabled={disableInputFileds} label="From Date" name="from_date" formik={formik} isRequired type="date" />
                        <FormInput isDisabled={disableInputFileds} label="To Date" name="to_date" formik={formik} isRequired type="date" />
                    </Panel>
                </div>

                <div className="col-span-4">
                    <Panel title="Credit Note Information" classNames="grid grid-cols-2 gap-3">
                        <FormSearchableDropdown
                            isDisabled={disableInputFileds}
                            method={COMMON.SEARCH}
                            methodBody={{
                                doctype: "Customer",
                                reference_doctype: "Sales Invoice",
                                page_length: 10
                            }}
                            swrKey="customer_payments_party"
                            options={[]}
                            label="Party"
                            name="party"
                            formik={formik}
                            isRequired
                            swrConfig={{ revalidateIfStale: true }}
                        />
                        <FormInput isDisabled={disableInputFileds} label="Posting Date" name="posting_date" formik={formik} isRequired type="date" />
                        <FormInput isDisabled={disableInputFileds} label="Customer Reference" name="customer_reference" formik={formik} isRequired />
                        <FormTextArea isDisabled={disableInputFileds} label="Remarks" name="remarks" formik={formik} isRequired />
                    </Panel>
                </div>

                <div className="col-span-3">
                    <Panel classNames="grid grid-cols-1 gap-3 h-[145px]" title="Allocation Information">
                        <FormInput isDisabled={disableInputFileds} label="Amount (Credit Note Amount)" name="amount" formik={formik} isRequired type="number" />
                        <div className="grid grid-cols-2 gap-3">
                            <FormInput label="Allocated Amount" name="allocated_amount" isDisabled formik={formik} />
                            <FormInput label="Unallocated Amount" name="unallocated_amount" isDisabled formik={formik} />
                        </div>
                    </Panel>
                </div>
            </div>

            {isOutstandingFetchable && !disableInputFileds && (
                <Button onClick={getOutstandinginvoices} className="cursor-pointer mt-3" size="sm">
                    Get Outstanding Invoices
                </Button>
            )}


            {!isEmpty(allocations) && <ReferenceDocumentSection parentFormik={formik} />}
        </div>
    )
}

export default ViewCreditNoteCreation
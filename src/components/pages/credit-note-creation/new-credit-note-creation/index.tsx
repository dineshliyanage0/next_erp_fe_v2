import FormInput from "@/components/common/form-components/FormInput"
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown"
import FormTextArea from "@/components/common/form-components/FormTextArea"
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader"
import { Panel } from "@/components/common/panel/Panel"
import { htmlSanitizer } from "@/components/libs/libs"
import { Button } from "@/components/ui/button"
import { COMMON, CREDIT_NOTE_CREATION } from "@/consts/methods.consts"
import { CREDIT_NOTE_CREATION_TAG } from "@/consts/tag.consts"
import { frappeErrorHandlerV2, getNumber } from "@/utils/utils"
import { useFormik } from "formik"
import { keyInvalidator, useFrappeCreateDoc, useFrappePostCall } from "frappe-react-hooks"
import { get, isEmpty } from "lodash"
import moment from "moment"
import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import * as Yup from "yup"
import { ReferenceDocumentSection } from "./components/ReferenceDocumentSection"

export const CreditNoteCreation = () => {
    const navigate = useNavigate()

    const [references, setReferences] = useState<any[]>([])
    const { call: getOutstandingInvoicesCall, loading } = useFrappePostCall(CREDIT_NOTE_CREATION.GET_OUTSTANDING_INVOICES_FOR_CUSTOMERS)

    const { createDoc } = useFrappeCreateDoc();

    const formik = useFormik({
        initialValues: {
            from_date: moment().format('YYYY-MM-DD'),
            to_date: moment().format('YYYY-MM-DD'),
            posting_date: moment().format('YYYY-MM-DD'),
            party: '',
            amount: '',
        },
        validationSchema: Yup.object({
            party: Yup.string().required("Party is required"),
            posting_date: Yup.string().required("Posting date is required"),
            amount: Yup.string().required("Amount account is required"),
        }),
        onSubmit(val: any) {
            let modifiedModel = {
                ...val,
                allocations: references
            }

            const totalAllocations = get(modifiedModel, 'allocations', [])?.reduce((total: any, line: any) => total + getNumber(line.allocated_amount ?? 0), 0)

            if (totalAllocations < get(val, 'amount')) {
                toast.error(`The total credit note amount must be fully allocated. Processing cannot continue with any unallocated amount.`)
                return
            }

            if (totalAllocations > get(val, 'amount')) {
                toast.error(`The total allocated amount cannot be greater than the credit note amount.`)
                return
            }

            toast.promise(createDoc('Credit Note Creation', {
                ...modifiedModel
            }), {
                loading: 'Saving...',
                error: (error: any) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success(response) {
                    keyInvalidator([CREDIT_NOTE_CREATION_TAG.LIST])
                    navigate(`/app/credit-note-creation/${get(response, 'name')}`, { replace: true })

                    return "Credit not creation has been created successfully.";
                },
            });

        }
    })


    const { from_date, to_date, party, amount } = formik.values
    const isOutstandingFetchable = (from_date && to_date && party && amount > 0)

    useEffect(() => {
        setReferences([])
    }, [from_date, to_date, party])

    const getOutstandinginvoices = () => {
        toast.promise(getOutstandingInvoicesCall(formik.values), {
            loading: "loading...",
            error: (error: Error) => {
                return frappeErrorHandlerV2(error)
            },
            success(res) {
                const data = get(res, 'message', [])
                setReferences(data)
                return "Outstanding sales invoices are loaded";
            }
        });
    }

    const pageActions: PageHeaderActions = [
        {
            text: "Save",
            onClick: formik.submitForm,
            buttonVariant: "default",
            isDisabled: !isOutstandingFetchable || isEmpty(references) || loading
        },
        {
            text: "Reset",
            onClick: () => {
                formik.resetForm()
                // setToAccountInfo({})
                setReferences([])
            },
            buttonVariant: "destructive"
        }
    ]

    return (
        <div>
            <PageHeader enableBackButton title="Credit Note Tool" actions={pageActions} subtitle="Accounting" />

            <div className="grid grid-cols-10 gap-3">
                <div className="col-span-3 ">
                    <Panel classNames="grid grid-cols-2 gap-3 h-[145px]" title="Outstanding Invoice Filter">
                        <FormInput label="From Date" name="from_date" formik={formik} isRequired type="date" />
                        <FormInput label="To Date" name="to_date" formik={formik} isRequired type="date" />
                    </Panel>
                </div>

                <div className="col-span-4">
                    <Panel title="Credit Note Information" classNames="grid grid-cols-2 gap-3">
                        <FormSearchableDropdown
                            method={COMMON.SEARCH}
                            methodBody={{
                                "doctype": "Customer",
                                "reference_doctype": "Sales Invoice",
                                "page_length": 10
                            }}
                            swrKey={'customer_payments_party'}
                            options={[]}
                            label="Party"
                            name="party"
                            formik={formik}
                            isRequired
                            swrConfig={{ revalidateIfStale: true }} />
                        <FormInput label="Posting Date" name="posting_date" formik={formik} isRequired type="date" />
                        <FormInput label="Customer Reference" name="customer_reference" formik={formik} isRequired />

                        <FormTextArea label="Remarks" name="remarks" formik={formik} isRequired />
                    </Panel>

                </div>
                <div className="col-span-3">
                    <Panel classNames="grid grid-cols-1 gap-3 h-[145px]" title="Allocation Information">
                        <FormInput label="Amount (Credit Note Amount)" name="amount" formik={formik} isRequired type="number" />
                        {Boolean(get(formik, 'values.unallocated_amount') || get(formik, 'values.allocated_amount')) && (<div className="grid grid-cols-2 gap-3 ">

                            <FormInput
                                label="Allocated Amount"
                                name="allocated_amount"
                                isDisabled
                                formik={formik}
                            />
                            <FormInput
                                label="Unallocated Amount"
                                name="unallocated_amount"
                                isDisabled
                                formik={formik}
                            />
                        </div>)}
                    </Panel>
                </div>

            </div>

            {isOutstandingFetchable && <Button
                onClick={getOutstandinginvoices}
                className="cursor-pointer mt-3"
                size={"sm"}>Get Outstanding Invoices
            </Button>}

            {!isEmpty(references) && <ReferenceDocumentSection parentFormik={formik} references={references} setReferences={setReferences} />}
        </div>
    )
}

export default CreditNoteCreation
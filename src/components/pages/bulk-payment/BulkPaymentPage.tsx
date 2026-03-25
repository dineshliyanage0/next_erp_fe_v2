import FormDropDown from "@/components/common/form-components/FormDropDown"
import FormInput from "@/components/common/form-components/FormInput"
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown"
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader"
import { Panel } from "@/components/common/panel/Panel"
import TupleCard from "@/components/common/tuple-card/TupleCard"
import TupleCardLine from "@/components/common/tuple-card/TupleCardLine"
import useDisclosure from "@/components/hooks/useDisclosure"
import { htmlSanitizer } from "@/components/libs/libs"
import { Button } from "@/components/ui/button"
import { BULK_PAYMENTS, COMMON, PAYMENT_ENTRY, SERVICE_INVOICE } from "@/consts/methods.consts"
import { PAYMENT_ENTRY_TAG, PURCHASE_INVOICE_TAGS, SALES_INVOICE_TAG, SHIFT_TAG } from "@/consts/tag.consts"
import { currencyFormatter, getNumber } from "@/utils/utils"
import { useFormik } from "formik"
import { keyInvalidator, useFrappeCreateDoc, useFrappePostCall } from "frappe-react-hooks"
import { get, isEmpty } from "lodash"
import moment from "moment"
import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import * as Yup from "yup"
import GetOutstandingInvoicesDialog from "./components/GetOutstandingInvoicesDialog"
import { ReferenceDocumentSection } from "./components/ReferenceDocumentSection"
import { clearanceDateShowMods } from "../payment-entry/NewPaymentEntryPage"
import FormCheckBox from "@/components/common/form-components/FormCheckBox"
import FormDatePicker from "@/components/common/form-components/FormDatePicker"

export interface IReferenceDocument {
    voucher_no: string;
    voucher_type: string;
    posting_date: Date;
    invoice_amount: number;
    payment_amount: number;
    outstanding_amount: number;
    due_date: Date;
    currency: string;
    account: string;
    exchange_rate: number;
    customer_reference: string;
    allocated_amount: any
}

export const BulkPaymentPage = () => {
    const disclosure = useDisclosure()
    const navigate = useNavigate()

    const [partyInfo, setPartyInfo] = useState<any>({})
    const [fetchInfo, setFetchInfo] = useState<any>(false)
    const [toAccountInfo, setToAccountInfo] = useState<any>({})
    const [references, setReferences] = useState<IReferenceDocument[]>([])
    const [showClearanceDate, setShowClearanceDate] = useState(false)

    const { createDoc } = useFrappeCreateDoc();

    const getTotalAllocatedAmount = () => {
        let total = 0;

        references.forEach((line: IReferenceDocument) => {
            total += getNumber(line?.allocated_amount || 0)
        })

        return getNumber(total);
    }

    const formik = useFormik({
        initialValues: {
            posting_date: moment().format('YYYY-MM-DD'),
            reference_date: moment().format('YYYY-MM-DD'),
            clearance_date: moment().format('YYYY-MM-DD'),
            posting_date_as_clearance_date: 1,
            party: '',
            mode_of_payment: '',
            paid_to: '',
            paid_amount: 0,
            "_type": "create",
        },
        validationSchema: Yup.object({
            party: Yup.string().required("Party is required"),
            mode_of_payment: Yup.string().required("Mode of payment is required"),
            paid_to: Yup.string().required("Paid to account is required"),
            paid_amount: Yup.number().min(1, "Amount received should be greater than 0").required("Amount received amount is required"),
            ...showClearanceDate ? {
                clearance_date: Yup.string().when("posting_date_as_clearance_date", {
                    is: false,
                    then: (schema) => schema.required("Clearance Date is required"),
                    otherwise: (schema) => schema.notRequired(),
                }),
            } : {}
        }),
        onSubmit(val: any) {
            let modifiedModel = {
                ...val,
                docstatus: get(val, '_type') == 'save&new' ? 1 : 0,
                target_exchange_rate: 1,
                paid_from_account_currency: "LKR",
                paid_to_account_currency: "LKR",
                series: "ACC-PAY-.YYYY.-",
                reference_date: "2024-09-01",
                party_type: "Customer",
                payment_type: "Receive",
                references: references.map((ref) => {
                    return {
                        reference_doctype: ref.voucher_type,
                        reference_name: ref.voucher_no,
                        reference_date: ref.posting_date,
                        total_amount: ref.invoice_amount,
                        outstanding_amount: ref.outstanding_amount,
                        allocated_amount: ref.allocated_amount,
                        account: ref.account,
                        exchange_rate: ref.exchange_rate,
                        currency: ref.currency,
                        due_date: ref.due_date
                    }
                }),
                received_amount: getNumber(val.paid_amount),
                unallocated_amount: (getNumber(val.paid_amount) - getTotalAllocatedAmount())
            }

            modifiedModel["paid_amount"] = getNumber(val.paid_amount)

            if (get(val, 'posting_date_as_clearance_date')) {
                modifiedModel["clearance_date"] = get(val, 'posting_date')
            }

            if (!getTotalAllocatedAmount()) {
                toast.error("Please allocate the payment amount to the invoices")
                return;
            }

            toast.promise(createDoc('Payment Entry', {
                ...modifiedModel
            }), {
                loading: 'Saving...',
                error: (error: any) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success(response) {
                    keyInvalidator([PAYMENT_ENTRY_TAG.LIST, SALES_INVOICE_TAG.LIST, 'sales-invoice-view', PURCHASE_INVOICE_TAGS.LIST,
                    PURCHASE_INVOICE_TAGS.VIEW, SHIFT_TAG.CARDS_INVOICE_LIST, SHIFT_TAG.CASH_INVOICE_LIST, SERVICE_INVOICE.LIST,
                    SHIFT_TAG.CREDIT_INVOICE_LIST, SHIFT_TAG.NUMBER_CARD_VALUES])

                    if (val._type === "create") {

                        navigate(`/app/payment-entry/${get(response, 'name')}`, { replace: true })

                    } else if (val._type === "save&new") {
                        const preservedValues = {
                            posting_date: val.posting_date,
                            reference_date: val.reference_date,
                            party: val.party,
                            "_type": "create"
                        };

                        formik.resetForm({
                            values: {
                                ...formik.initialValues,
                                ...preservedValues
                            }
                        });

                        setReferences([]);
                        setToAccountInfo({});

                        setFetchInfo(!fetchInfo)
                    }

                    return "Payment Entry has been created successfully.";
                },
            });

        }
    })

    const { call: getDefaultToAccount, loading } = useFrappePostCall(BULK_PAYMENTS.GET_DEFAULT_ACCOUNT, {});
    const { call: getPartyInfo } = useFrappePostCall(BULK_PAYMENTS.GET_PARTY_INFO, {});
    const { call: getAccountInfo } = useFrappePostCall(BULK_PAYMENTS.GET_ACCOUNT_INFO, {});

    const modeOfPayment = formik.values.mode_of_payment
    const party = formik.values.party
    const toAccount = formik.values.paid_to
    const paidAmount = getNumber(formik.values.paid_amount)
    const postingDate = formik.values.posting_date
    const postingDateAsClearanceDate = get(formik.values, 'posting_date_as_clearance_date')

    const isOutstandingFetchable = (party && modeOfPayment && paidAmount > 0 && postingDate && toAccount)

    useEffect(() => {
        setReferences([])
    }, [party, modeOfPayment, toAccount, paidAmount, postingDate])

    useEffect(() => {
        if (postingDate && postingDateAsClearanceDate) {
            formik.setFieldValue('clearance_date', postingDate)
        }
    }, [postingDate])

    useEffect(() => {
        setShowClearanceDate(clearanceDateShowMods.includes(modeOfPayment))

    }, [modeOfPayment])

    useEffect(() => {
        if (modeOfPayment) {
            getDefaultToAccount({ mop: modeOfPayment }).then((value: any) => {
                const account: any = get(value, 'message')

                if (account) {
                    formik.setFieldValue('paid_to', account)
                }
            }).catch((error: any) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)[0]) : null
                toast.error(htmlSanitizer(err_msg?.message || "An error occurred"))
                formik.setFieldValue('paid_to', null)
            })
        }
    }, [modeOfPayment])

    useEffect(() => {
        if (party) {
            getPartyInfo({ party, posting_date: postingDate }).then((value: any) => {
                const info = get(value, 'message')

                setPartyInfo(info)
            })
        }
    }, [party, fetchInfo])

    useEffect(() => {
        if (toAccount) {
            getAccountInfo({ account: toAccount, posting_date: postingDate }).then((value: any) => {
                const info = get(value, 'message')

                setToAccountInfo(info)
            })
        }
    }, [toAccount, fetchInfo])

    const pageActions: PageHeaderActions = [
        {
            text: "Save",
            onClick: () => {
                formik.setFieldValue("_type", "create");
                formik.submitForm();
            },
            buttonVariant: "default",
            isDisabled: !isOutstandingFetchable || isEmpty(references)
        },
        {
            text: "Save & New",
            onClick: () => {
                formik.setFieldValue("_type", "save&new");
                formik.submitForm();
            },
            buttonVariant: "default",
            isDisabled: !isOutstandingFetchable || isEmpty(references)
        },
        {
            text: "Reset",
            onClick: () => {
                formik.resetForm()
                setPartyInfo({})
                setToAccountInfo({})
                setReferences([])
            },
            buttonVariant: "destructive"
        }
    ]

    return (
        <div>
            <PageHeader enableBackButton title="Customer Payments Bulk" actions={pageActions} subtitle="Accounts" />

            <GetOutstandingInvoicesDialog partyInfo={partyInfo} parentFormik={formik} setReferences={setReferences} disclosure={disclosure} />

            <div className="grid grid-cols-8 gap-3">
                <div className="col-span-2">
                    <Panel classNames="grid grid-cols-2 gap-3 min-h-[116px]" title="Reference Information">
                        <FormInput label="Posting Date" name="posting_date" formik={formik} isRequired type="date" />
                        <FormInput label="Reference Date" name="reference_date" formik={formik} isRequired type="date" />
                        {showClearanceDate &&
                            <div className=" col-span-2">
                                <FormCheckBox label="Use Posting Date as Clearance date" name="posting_date_as_clearance_date" formik={formik} />
                            </div>
                        }
                        {Boolean(showClearanceDate && !postingDateAsClearanceDate) &&
                            <div className=" col-span-2">
                                <FormInput disabled={postingDateAsClearanceDate} type="date" label="Clearance Date" name="clearance_date" formik={formik} />
                            </div>
                        }
                        <div className="col-span-2">
                            <FormInput label="Reference No." name="reference_no" formik={formik} type="text" />
                        </div>
                    </Panel>
                </div>

                <div className="col-span-3">
                    <Panel title="General Information" classNames="grid grid-cols-2 gap-3">
                        <FormSearchableDropdown
                            method={COMMON.SEARCH}
                            methodBody={{
                                "doctype": "Customer",
                                "reference_doctype": "Payment Entry",
                                "page_length": 10
                            }}
                            swrKey={'bulk_payments_party'}
                            options={[]}
                            label="Party"
                            name="party"
                            formik={formik}
                            isRequired
                            swrConfig={{ revalidateIfStale: true }} />

                        <FormDropDown
                            method={PAYMENT_ENTRY.GET_MODE_OF_PAYMENT}
                            methodBody={{}}
                            label="Mode"
                            name="mode_of_payment"
                            formik={formik}
                            isRequired />
                        <div className="col-span-2">
                            <TupleCard>
                                <TupleCardLine valueClassName="font-bold" title="Party Balance" valuePosition="end" value={currencyFormatter(getNumber(get(partyInfo, "party_balance", 0)))} />
                            </TupleCard>
                        </div>
                    </Panel>
                </div>

                <div className="col-span-3">
                    <Panel classNames="grid grid-cols-2 gap-3" title="Accounting Information">
                        <FormSearchableDropdown
                            label="Paid To"
                            name="paid_to"
                            isDisabled={loading}
                            method={BULK_PAYMENTS.GET_PAID_TO_ACCOUNTS_BASED_ON_MOP}
                            methodBody={{
                                mop: formik.values.mode_of_payment
                            }}
                            swrKey={formik.values?.mode_of_payment}
                            formik={formik}
                            isRequired />

                        <FormInput type="number" label="Amount Received" name="paid_amount" formik={formik} isRequired />

                        <div className="col-span-2">
                            <TupleCard>
                                <TupleCardLine valueClassName="font-bold" title="Account Balance" valuePosition="end" value={currencyFormatter(getNumber(get(toAccountInfo, "account_balance", 0)))} />
                            </TupleCard>
                        </div>
                    </Panel>
                </div>
            </div>

            {isOutstandingFetchable && <Button onClick={disclosure.onOpen} className="w-[170px] mt-3" size={"sm"}>Get Outstanding Invoices</Button>}

            {!isEmpty(references) && <ReferenceDocumentSection parentFormik={formik} references={references} setReferences={setReferences} />}
        </div>
    )
}
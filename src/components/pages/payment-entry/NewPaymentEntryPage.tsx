import { CustomTable } from "@/components/common/custom-table/CustomTable";
import FormCheckBox from "@/components/common/form-components/FormCheckBox";
import FormDatePicker from "@/components/common/form-components/FormDatePicker.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import FormTextArea from "@/components/common/form-components/FormTextArea";
import MessageBox from "@/components/common/message-box/MessageBox";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import { useCustomTable } from "@/components/hooks/useCustomTable";
import { htmlSanitizer } from "@/components/libs/libs";
import { Button } from "@/components/ui/button";
import { COMMON, PAYMENT_ENTRY, SERVICE_INVOICE } from "@/consts/methods.consts";
import { PAYMENT_ENTRY_TAG, PURCHASE_INVOICE_TAGS, SALES_INVOICE_TAG, SHIFT_TAG } from "@/consts/tag.consts";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import {
    keyInvalidator,
    useFrappeCreateDoc,
    useFrappeGetCall,
    useFrappePostCall
} from "frappe-react-hooks";
import { cloneDeep, get, isArray, isEmpty, size } from "lodash";
import { Plus } from "lucide-react";
import moment from "moment";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";

const NewPaymentEntryPage = () => {
    const [paymentType, setPaymentType] = useState('')
    let [searchParams] = useSearchParams();
    const [initialValues, setInitialValues]: any = useState({})
    const [partyInformation, setPartyInformation] = useState({})
    const partyInformationRef: any = useRef()
    const payToRef: any = useRef()
    const payFromRef: any = useRef()
    const internalTransferRef: any = useRef()
    const deductionsTableRef: any = useRef()

    const { data: _modeOfPayment, isLoading } = useFrappeGetCall(PAYMENT_ENTRY.GET_MODE_OF_PAYMENT, {}, 'mode-of-payment')
    const modeOfPayments = get(_modeOfPayment, 'message', [])
    const navigate = useNavigate();
    const si = searchParams.get('si')
    const pi = searchParams.get('pi')
    const [showClearanceDate, setShowClearanceDate] = useState(false)

    const { createDoc, loading } = useFrappeCreateDoc({
        invalidateKeys: [
            PAYMENT_ENTRY_TAG.LIST, SALES_INVOICE_TAG.LIST, 'sales-invoice-view' + si, PURCHASE_INVOICE_TAGS.LIST,
            PURCHASE_INVOICE_TAGS.VIEW + pi, SHIFT_TAG.CARDS_INVOICE_LIST, SHIFT_TAG.CASH_INVOICE_LIST,
            SHIFT_TAG.CREDIT_INVOICE_LIST, SHIFT_TAG.NUMBER_CARD_VALUES, SERVICE_INVOICE.LIST
        ]
    });

    const { call } = useFrappePostCall(PAYMENT_ENTRY.GET_PAYMENT_ENTRY_FOR_SI)

    const formik = useFormik({
        initialValues: { "series": "ACC-PAY-.YYYY.-", posting_date_as_clearance_date: 1 } as any,
        validationSchema: Yup.object({
            mode_of_payment: Yup.string().required("Mode of Payment is required"),
            posting_date: Yup.string().required("Posting date is required"),
            payment_type: Yup.string().required("Payment Type is required"),
            ...showClearanceDate ? {
                clearance_date: Yup.string().when("posting_date_as_clearance_date", {
                    is: false,
                    then: (schema) => schema.required("Clearance Date is required"),
                    otherwise: (schema) => schema.notRequired(),
                }),
            } : {}
        }),
        onSubmit: async (values) => {
            let deductions = get(deductionsTableRef, 'current', [])

            let modifiedModel = {
                ...values,
                target_exchange_rate: 1,
                "paid_from_account_currency": "LKR",
                "paid_to_account_currency": "LKR",
                posting_date: moment(get(values, 'posting_date')).format('YYYY-MM-DD'),
                reference_date: get(values, 'reference_date') ? moment(get(values, 'reference_date')).format('YYYY-MM-DD') : ''
            }

            if (get(values, 'posting_date_as_clearance_date')) {
                modifiedModel["clearance_date"]
            }

            if (paymentType == 'Pay') {
                const partyInformationModel = await partyInformationRef.current.submitForm()
                if (!partyInformationRef.current.isValid) {
                    return
                }

                const payToModel = await payFromRef.current.submitForm()
                if (!payFromRef.current.isValid) {
                    return
                }

                modifiedModel = {
                    ...modifiedModel, ...partyInformationModel, ...payToModel,
                    received_amount: get(payToModel, 'paid_amount'),
                    deductions: deductions.map((item: any) => ({ ...item, amount: get(item, 'amount', 0) * -1 }))
                }


            } else if (paymentType == 'Receive') {
                const partyInformationModel = await partyInformationRef.current.submitForm()
                if (!partyInformationRef.current.isValid) {
                    return
                }

                const payFromModel = await payToRef.current.submitForm()
                if (!payToRef.current.isValid) {
                    return
                }

                modifiedModel = {
                    ...modifiedModel, ...partyInformationModel, ...payFromModel,
                    received_amount: get(payFromModel, 'paid_amount'),
                    deductions: deductions
                }

            } else if (paymentType == 'Internal Transfer') {
                const internalTransferModel = await internalTransferRef.current.submitForm()
                if (!internalTransferRef.current.isValid) {
                    return
                }

                modifiedModel = {
                    ...modifiedModel, ...internalTransferModel,
                    received_amount: get(internalTransferModel, 'paid_amount'),
                    deductions: deductions
                }
            }

            const totalDeductions = deductions.reduce((prev: number, curr: any) => (prev + (+get(curr, 'amount'))), 0)

            if (isArray(modifiedModel.references) && size(modifiedModel.references) > 0) {
                if (modifiedModel?.party_type == 'Customer' && modifiedModel?.payment_type == 'Pay') {
                    modifiedModel.references[0].allocated_amount = (Number(modifiedModel.received_amount + Number(totalDeductions))) * -1
                }
                else if (modifiedModel?.party_type == 'Supplier' && modifiedModel?.payment_type == 'Receive') {
                    modifiedModel.references[0].allocated_amount = (Number(modifiedModel.received_amount) + Number(totalDeductions)) * -1
                }
                else {
                    modifiedModel.references[0].allocated_amount = Number(modifiedModel.received_amount) + Number(totalDeductions)
                }
            }

            const { paid_amount, received_amount, ...rest } = modifiedModel

            toast.promise(createDoc('Payment Entry', {
                ...rest,
                paid_amount: Number(paid_amount),
                received_amount: Number(received_amount)
            }), {
                loading: 'Saving...',
                error: (error: any) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success(response) {
                    keyInvalidator([PURCHASE_INVOICE_TAGS.VIEW + pi])
                    navigate(`/app/payment-entry/${get(response, 'name')}`, { replace: true })
                    return "Payment Entry has been created successfully.";
                },
                finally() {
                    return
                },
            });
        }
    });

    useEffect(() => {
        formik.setFieldValue('reference_date', new Date())
        formik.setFieldValue('posting_date', new Date())
    }, [])

    const postingDateAsClearanceDate = get(formik.values, 'posting_date_as_clearance_date')

    useEffect(() => {
        if (si) {
            call({
                dt: "Sales Invoice",
                dn: si
            }).then((response: any) => {
                const data = get(response, 'message')
                const model = {
                    "partyInformation": {
                        party_type: get(data, 'party_type'),
                        party: get(data, 'party'),
                    },
                    "payTo": {
                        paid_from: get(data, 'paid_from'),
                        paid_to: get(data, 'paid_to'),
                        paid_amount: get(data, 'paid_amount'),
                    },
                    "payFrom": {
                        paid_from: get(data, 'paid_from'),
                        paid_to: get(data, 'paid_to'),
                        paid_amount: get(data, 'paid_amount'),
                    }

                }
                setInitialValues(model)
                formik.setValues(
                    {
                        payment_type: get(data, 'payment_type'),
                        company: get(data, 'company'),
                        mode_of_payment: "Cash",
                        series: get(data, 'naming_series'),
                        ref_date: get(data, 'reference_date'),
                        posting_date: get(data, 'posting_date'),
                        references: get(data, 'references'),
                        reference_date: moment().format('MM-DD-YYYY'),
                        posting_date_as_clearance_date: 1,
                        clearance_date: get(data, 'posting_date')
                    }
                )
            })

        }
        if (pi) {
            call({
                dt: "Purchase Invoice",
                dn: pi
            }).then((response: any) => {
                const data = get(response, 'message')
                const model = {
                    "partyInformation": {
                        party_type: get(data, 'party_type'),
                        party: get(data, 'party'),
                    },
                    "payFrom": {
                        paid_from: get(data, 'paid_from'),
                        paid_to: get(data, 'paid_to'),
                        paid_amount: get(data, 'paid_amount'),
                    },
                    "payTo": {
                        paid_from: get(data, 'paid_from'),
                        paid_to: get(data, 'paid_to'),
                        paid_amount: get(data, 'paid_amount'),
                    },

                }
                setInitialValues(model)
                formik.setValues(
                    {
                        payment_type: get(data, 'payment_type'),
                        company: get(data, 'company'),
                        mode_of_payment: "Cash",
                        series: get(data, 'naming_series'),
                        ref_date: get(data, 'reference_date'),
                        posting_date: get(data, 'posting_date'),
                        references: get(data, 'references'),
                        reference_date: moment().format('MM-DD-YYYY'),
                        posting_date_as_clearance_date: 1,
                        clearance_date: get(data, 'posting_date')
                    }
                )
            })

        }
    }, [si, pi])


    const pageActions: PageHeaderActions = [
        {
            text: "Save",
            onClick: formik.submitForm,
            buttonVariant: "default"
        },
        {
            text: "Cancel",
            onClick: () => {
            },
            buttonVariant: "destructive"
        }
    ]

    const selectedPaymentType = get(formik.values, 'payment_type')
    const postingDate = get(formik, 'values.posting_date', '')
    const selectedModeOfPayment = get(formik, 'values.mode_of_payment', '')

    useEffect(() => {
        if (get(formik.values, 'payment_type')) setPaymentType(get(formik.values, 'payment_type', ''))
    }, [selectedPaymentType])

    useEffect(() => {
        if (postingDate && postingDateAsClearanceDate) {
            formik.setFieldValue('clearance_date', postingDate)
        }
    }, [postingDate])

    useEffect(() => {
        setShowClearanceDate(clearanceDateShowMods.includes(selectedModeOfPayment))

    }, [selectedModeOfPayment])

    const typeOfPaymentMarkup = (
        <Panel classNames="grid grid-cols-2 gap-3" disabled={loading} title={"Type of Payment"}>
            <FormInput value={'ACC-PAY-.YYYY.-'} label="Series" isDisabled name="series" formik={formik} isRequired />
            <FormDropDown options={modeOfPayments} label="Mode of Payment" name="mode_of_payment" formik={formik}
                isRequired />
            <FormDatePicker isRequired label="Posting Date" formik={formik} name="posting_date" />
            <FormDropDown options={paymentTypes} label="Payment Type" name="payment_type" formik={formik} isRequired />
            <FormInput label="Cheque/Reference No" name="reference_no" formik={formik} />
            <FormDatePicker label="Reference Date" formik={formik} name="reference_date" />
            {showClearanceDate &&
                <>
                    <div className="flex items-center">
                        <FormCheckBox label="Use Posting Date as Clearance date" name="posting_date_as_clearance_date" formik={formik} />
                    </div>
                    {!postingDateAsClearanceDate && <FormDatePicker isDisabled={postingDateAsClearanceDate} label="Clearance Date" name="clearance_date" formik={formik} />}
                </>
            }
        </Panel>
    )


    return (
        <>
            <PageHeader enableBackButton title="Payment Entry" isLoading={loading} subtitle="Accounting"
                actions={pageActions} />
            {
                showClearanceDate &&
                <MessageBox type="warning" title="Warning">
                    <p>Verify the clearance date before saving.</p>
                </MessageBox>
            }
            <div className="grid grid-cols-2 gap-3">
                {!isLoading ? typeOfPaymentMarkup : null}
                {(paymentType == 'Pay' || paymentType == 'Receive') &&
                    <PartyInformationComponent loading={loading}
                        setPartyInformation={setPartyInformation}
                        initialValues={initialValues?.partyInformation}
                        parentRef={partyInformationRef} />}
                {
                    paymentType == 'Pay' &&
                    (<PayFromComponent modeOfPayment={get(formik.values, 'mode_of_payment')} initialValues={initialValues?.payFrom} loading={loading} parentRef={payFromRef}
                        partyInformation={partyInformation} />)}
                {paymentType == 'Receive' &&
                    <PayToComponent modeOfPayment={get(formik.values, 'mode_of_payment')} loading={loading} parentRef={payToRef} partyInformation={partyInformation}
                        initialValues={initialValues?.payTo} />}
                {paymentType == 'Internal Transfer' &&
                    <PayInternalComponent loading={loading} parentRef={internalTransferRef} />}
                {
                    (selectedModeOfPayment && selectedPaymentType) &&
                    (<PaymentEntryDeductionsTable loading={loading} parentRef={deductionsTableRef} />)
                }


            </div>
        </>
    )
}

export default NewPaymentEntryPage

const paymentTypes = [
    { value: 'Receive', label: 'Receive' },
    { value: 'Pay', label: 'Pay' },
    { value: 'Internal Transfer', label: 'Internal Transfer' }
]

const partyTypes = [
    { value: 'Customer', label: 'Customer' },
    { value: 'Employee', label: 'Employee' },
    { value: 'Supplier', label: 'Supplier' },
]

const PartyInformationComponent = ({ loading, setPartyInformation, initialValues = {}, parentRef }: any) => {
    const formik = useFormik({
        initialValues: {},
        validationSchema: Yup.object({
            party_type: Yup.string().required("Party Type Account is required"),
            party: Yup.string().required("Party is required"),
        }),
        onSubmit: (values: any) => {
            return values
        }
    });

    parentRef.current = formik


    useEffect(() => {
        if (initialValues) formik.setValues(initialValues)
    }, [JSON.stringify(initialValues)])


    useEffect(() => {
        setPartyInformation(formik.values)
    }, [JSON.stringify(formik.values)])

    const partySearchQueryByType = {
        "Supplier": '',
        "Customer": '',
        "Employee": 'erpnext.controllers.queries.employee_query'
    }

    return (
        <Panel classNames="grid grid-cols-2 gap-3" disabled={loading} title={"Party Information"}>

            <FormDropDown options={partyTypes} label="Party Type" name="party_type" formik={formik} isRequired />
            <FormInput label="Company Bank Account" name="bank_account" formik={formik} />
            <FormSearchableDropdown method={COMMON.SEARCH} methodBody={{
                "doctype": get(formik.values, 'party_type'),
                "reference_doctype": "Payment Entry",
                "query": get(partySearchQueryByType, get(formik.values, 'party_type')),
                "page_length": 10
            }} swrKey={'payment-entry' + get(formik.values, 'party_type')} options={[]} label="Party" name="party"
                formik={formik} isRequired swrConfig={{ revalidateIfStale: true }} />

            <FormInput label="Party Bank Account" name="party_bank_account" formik={formik} />
            <FormInput label="Contact" name="contact_person" formik={formik} />
        </Panel>
    )
}

const PayFromComponent = ({ modeOfPayment, loading, parentRef, partyInformation, initialValues = {} }: any) => {
    const [payableAccounts, setPayableAccounts]: any = useState([])
    const [modeOfPaymentAccounts, setModeOfPaymentAccounts]: any = useState([])

    const { call: getmodeOfPaymentAccountsCall } = useFrappePostCall(PAYMENT_ENTRY.MODE_OF_PAYMENT_ACCOUNTS, {});
    const { call: getmodeOfPaymentDefaultAccountCall } = useFrappePostCall(PAYMENT_ENTRY.MODE_OF_PAYMENT_DEFAULT_ACCOUNT, {});
    const { call: getAccountBalance } = useFrappePostCall(PAYMENT_ENTRY.MODE_OF_PAYMENT_ACCOUNT_BALANCE, {});
    const { call: getPartyBalanceCall } = useFrappePostCall(PAYMENT_ENTRY.PARTY_ACCOUNT_DETAILS, {});
    const { call: getPayableAccounts } = useFrappePostCall(PAYMENT_ENTRY.GET_PAYABLE_ACCOUNTS, {});

    const formik = useFormik({
        initialValues: { "series": "ACC-PAY-.YYYY.-", },
        validationSchema: Yup.object({
            paid_from: Yup.string().required("Paid From Account is required"),
            paid_to: Yup.string().required("Paid to Account is required"),
            paid_amount: Yup.number().required("Paid Amount is required").typeError('Only Numbers are allow here'),
        }),
        onSubmit: (values: any) => {
            return values
        }
    });

    parentRef.current = formik

    useEffect(() => {
        getPayableAccounts({}).then((value) => {
            const data = get(value, 'message')
            if (isArray(data)) setPayableAccounts(data)
        })
    }, [])

    useEffect(() => {
        getmodeOfPaymentAccountsCall({}).then((value: any) => {
            const data: any = get(value, 'message')
            if (isArray(data)) setModeOfPaymentAccounts(data)
        })
    }, [])

    useEffect(() => {
        if (modeOfPayment) {
            getmodeOfPaymentDefaultAccountCall({ mop: modeOfPayment }).then((value: any) => {
                const account: any = get(value, 'message.account')
                if (account) formik.setFieldValue('paid_from', account)
            })
        }
    }, [modeOfPayment])


    const paidFrom = get(formik.values, 'paid_from', false)
    const party = get(partyInformation, 'party', false)
    const partyType = get(partyInformation, 'party_type', false)

    useEffect(() => {
        if (party && partyType) {
            getPartyBalanceCall({ party: party, party_type: partyType }).then((value: any) => {
                const data: any = get(value, 'message.party_balance')
                if (data) formik.setFieldValue('party_balance', data)
            })
        }
    }, [party, partyType])

    useEffect(() => {
        if (paidFrom) {
            getAccountBalance({ account: paidFrom }).then((value: any) => {
                const data: any = get(value, 'message')
                if (data) formik.setFieldValue('paid_from_account_balance', data)
            })
        }
    }, [paidFrom])


    useEffect(() => {
        if (initialValues) formik.setValues(initialValues)
    }, [JSON.stringify(initialValues)])

    return <>
        {
            (!isEmpty(payableAccounts) && !isEmpty(modeOfPaymentAccounts)) ? (
                <Panel classNames="grid grid-cols-2 gap-3" disabled={loading} title={"Pay From"}>
                    <FormDropDown options={payableAccounts} label="Account Paid To" name="paid_to" formik={formik} isRequired />
                    <FormDropDown options={modeOfPaymentAccounts} label="Account Paid From" name="paid_from"
                        formik={formik}
                        isRequired />
                    <FormInput isDisabled label="Account Balance" name="paid_from_account_balance" formik={formik} isRequired />
                    <FormInput type="number" label="Amount Paid" name="paid_amount" formik={formik} />
                    <FormInput isDisabled label="Party Balance" name="party_balance" formik={formik} />
                </Panel>
            ) : null
        }
    </>
}

const PayToComponent = ({ modeOfPayment, loading, parentRef, partyInformation, initialValues = {} }: any) => {
    const [modeOfPaymentDefaultAccounts, setModeOfPaymentDefaultAccounts]: any = useState([])
    const [receivableAccounts, setReceivableAccounts]: any = useState([])

    const { call: getAccountsCall } = useFrappePostCall(PAYMENT_ENTRY.MODE_OF_PAYMENT_ACCOUNTS, {});
    const { call: getmodeOfPaymentDefaultAccountCall } = useFrappePostCall(PAYMENT_ENTRY.MODE_OF_PAYMENT_DEFAULT_ACCOUNT, {});
    const { call: getAccountBalance } = useFrappePostCall(PAYMENT_ENTRY.MODE_OF_PAYMENT_ACCOUNT_BALANCE, {});
    const { call: getPartyBalanceCall } = useFrappePostCall(PAYMENT_ENTRY.PARTY_ACCOUNT_DETAILS, {});
    const { call: getReceivableAccounts } = useFrappePostCall(PAYMENT_ENTRY.GET_RECEIVABLE_ACCOUNTS, {});

    const formik = useFormik({
        initialValues: {},
        validationSchema: Yup.object({
            paid_from: Yup.string().required("Paid From Account is required"),
            paid_to: Yup.string().required("Paid to Account is required"),
            paid_amount: Yup.number().required("Paid Amount is required").typeError('Only Numbers are allow here'),
        }),
        onSubmit: (values: any) => {
            return values
        }
    });

    useEffect(() => {
        parentRef.current = formik
    }, [])

    const paidTo = get(formik.values, 'paid_to', false)
    const party = get(partyInformation, 'party', false)
    const partyType = get(partyInformation, 'party_type', false)

    useEffect(() => {
        getAccountsCall({}).then((value: any) => {
            const data: any = get(value, 'message')
            if (isArray(data)) setModeOfPaymentDefaultAccounts(data)
        })
    }, [])

    useEffect(() => {
        if (paidTo) {
            getAccountBalance({ account: paidTo }).then((value: any) => {
                const data: any = get(value, 'message')
                if (data) formik.setFieldValue('paid_to_account_balance', data)
            })
        }
    }, [paidTo])

    useEffect(() => {
        if (party && partyType) {
            getPartyBalanceCall({ party: party, party_type: partyType }).then((value: any) => {
                const data: any = get(value, 'message.party_balance')
                if (data) formik.setFieldValue('party_balance', data)
            })
            getReceivableAccounts({}).then((value: any) => {
                const data: any = get(value, 'message')
                if (isArray(data)) setReceivableAccounts(data)
            })
        }
    }, [party, partyType])

    useEffect(() => {
        if (initialValues) formik.setValues(initialValues)
    }, [JSON.stringify(initialValues)])


    useEffect(() => {
        if (modeOfPayment) {
            getmodeOfPaymentDefaultAccountCall({ mop: modeOfPayment }).then((value: any) => {
                const account: any = get(value, 'message.account')
                if (account) formik.setFieldValue('paid_to', account)
            })
        }
    }, [modeOfPayment])

    return <>
        {
            (!isEmpty(modeOfPaymentDefaultAccounts) && !isEmpty(receivableAccounts)) ? (
                <Panel classNames="grid grid-cols-2 gap-3" disabled={loading} title={"Account Paid To"}>
                    <FormDropDown options={modeOfPaymentDefaultAccounts} label="Account Paid To" name="paid_to" formik={formik}

                        isRequired />
                    <FormDropDown options={receivableAccounts} label="Account Paid From" name="paid_from" formik={formik}

                        isRequired />
                    <FormInput type="number" label="Amount Received" name="paid_amount" formik={formik} isRequired />
                    <FormInput isDisabled label="Account Balance" name="paid_to_account_balance" formik={formik} />
                    <FormInput isDisabled label="Party Balance" name="party_balance" formik={formik} />
                </Panel>

            ) : null
        }
    </>

}

const PayInternalComponent = ({ loading, parentRef }: any) => {
    const [fromAccounts, setFromAccounts]: any = useState([])
    const [toAccounts, setToAccounts]: any = useState([])
    const { call: getFromAccountsCall } = useFrappePostCall(PAYMENT_ENTRY.GET_INTERNAL_TRANSFER_ACCOUNTS, {});
    const { call: accountBalanceCall } = useFrappePostCall(PAYMENT_ENTRY.MODE_OF_PAYMENT_ACCOUNT_BALANCE, {});

    const formik = useFormik({
        initialValues: {},
        validationSchema: Yup.object({
            paid_from: Yup.string().required("Paid From Account is required"),
            paid_to: Yup.string().required("Paid to Account is required"),
            paid_amount: Yup.number().required("Paid Amount is required").typeError('Only Numbers are allow here'),
        }),
        onSubmit: (values: any) => {
            return values
        }
    });

    useEffect(() => {
        parentRef.current = formik
    }, [])

    const paidFromAccount = get(formik.values, 'paid_from')
    const paidToAccount = get(formik.values, 'paid_to')

    useEffect(() => {
        if (paidFromAccount) accountBalanceCall({ account: paidFromAccount }).then((value: any) => {
            formik.setFieldValue('paid_from_account_balance', get(value, 'message', 0))
        })
    }, [paidFromAccount])

    useEffect(() => {
        if (paidToAccount) accountBalanceCall({ account: paidToAccount }).then((value: any) => {
            formik.setFieldValue('paid_to_account_balance', get(value, 'message', 0))
        })
    }, [paidToAccount])

    useEffect(() => {
        getFromAccountsCall({}).then((value: any) => {
            const paidFrom: any = get(value, 'message.paid_from')
            const paidTo: any = get(value, 'message.paid_to')
            if (isArray(paidFrom)) setFromAccounts(paidFrom)
            if (isArray(paidTo)) setToAccounts(paidTo)
        })
    }, [])

    return (
        <Panel classNames="grid grid-cols-2 gap-3" disabled={loading} title={"Payment From/To"}>
            <FormDropDown options={fromAccounts} label="Account Paid From" name="paid_from" formik={formik} isRequired />
            <FormDropDown options={toAccounts} label="Account Paid To" name="paid_to" formik={formik} isRequired />
            <FormInput isDisabled label="Account Balance" name="paid_from_account_balance" formik={formik} />
            <FormInput isDisabled label="Account Balance" name="paid_to_account_balance" formik={formik} />
            <FormInput type="number" label="Amount" name="paid_amount" formik={formik} />
            <FormInput isDisabled label="Amount" name="paid_amount" formik={formik} />
        </Panel>
    )
}

const PaymentEntryDeductionsTable = ({ loading, parentRef }: any) => {
    const { sortHandler, linkHandler, moneyHandler, actionHandler, cellHandler } = useCustomTable()
    const [deductions, setDeductions]: any = useState([])


    const formik = useFormik({
        initialValues: {} as any,
        validationSchema: Yup.object({
            account: Yup.string().required("Item is required"),
            amount: Yup.number().min(1).required("amount is required").typeError('only numbers are allowed'),
        }),
        onSubmit: async (values) => {
            setDeductions((prevState: any[]) => [...prevState, values]);
            formik.resetForm()

        }
    });

    useEffect(() => {
        parentRef.current = deductions
    }, [JSON.stringify(deductions)])


    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "account",
            header(ctx) {
                return sortHandler({
                    align: "start",
                    context: ctx,
                    text: 'Account',
                })
            },
        },
        {
            accessorKey: "amount",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Amount',
                    align: 'end'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'amount',
                    align: "end"
                })
            }
        },
        {
            accessorKey: "description",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Description',
                    align: "end"
                })
            },
            cell(ctx) {
                const value = ctx.getValue()
                if (value) {
                    return cellHandler({
                        context: ctx,
                        accessorKey: 'description',
                        align: "end"
                    })
                }

                return (
                    <div className=" flex justify-end">
                        N/A
                    </div>
                )

            }
        },

        {
            accessorKey: "_",
            header() {
                return (
                    <div className="float-end">
                        Actions
                    </div>
                )
            },
            cell(ctx: any) {
                return (
                    <div className="float-end">
                        {actionHandler([
                            {
                                text: "Delete",
                                className: "text-red-500",
                                onClick: () => {
                                    let items = cloneDeep(deductions)
                                    const index = ctx.row.index
                                    items.splice(index, 1);
                                    setDeductions(items)
                                }
                            }
                        ])}
                    </div>
                )
            }
        }
    ]

    return (
        <>
            <Panel disabled={loading} title="Deductions">
                <div className="grid grid-cols-2 gap-3">
                    <FormDropDown
                        isDisabled={loading}
                        isRequired
                        label="Account"
                        name="account"
                        formik={formik}
                        method={PAYMENT_ENTRY.GET_ACCOUNTS_FOR_PAYMENT_DEDUCTIONS}
                        swrConfig={{ revalidateIfStale: true }}
                    />
                    <FormInput type="number" min={0} label="Amount" formik={formik} name="amount" isRequired />
                    <FormTextArea label="Description" formik={formik} name="description" />
                </div>

                <div className="flex justify-end w-full gap-3 mt-3">
                    <Button disabled={loading} size={"sm"} className="flex pl-2" variant={"outline"}
                        onClick={formik.submitForm}>
                        <Plus className="h-4" /> Add Line
                    </Button>
                </div>

                <CustomTable disableExport pagination={false} isLoading={loading}
                    showColumnFilters={false} searchable={false}
                    columns={columns} data={deductions} />
            </Panel>
        </>
    )
}

export const clearanceDateShowMods = ['Bank Draft', 'Cheque', 'Wire Transfer']

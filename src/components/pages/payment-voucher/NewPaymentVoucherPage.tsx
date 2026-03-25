import { CustomTable } from "@/components/common/custom-table/CustomTable";
import FormCheckBox from "@/components/common/form-components/FormCheckBox";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import FormTextArea from "@/components/common/form-components/FormTextArea";
import { DropdownOption } from "@/components/common/form-components/types/forms.types";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import { useCustomTable } from "@/components/hooks/useCustomTable";
import { htmlSanitizer } from "@/components/libs/libs";
import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { BULK_PAYMENTS, PAYMENT_ENTRY, PAYMENT_VOUCHER } from "@/consts/methods.consts.ts";
import { PAYMENT_VOUCHER_TAGS } from "@/consts/tag.consts.ts";
import { currencyFormatter, getNumber } from "@/utils/utils";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { useFrappeCreateDoc, useFrappeGetCall, useFrappePostCall } from "frappe-react-hooks";
import { get, isEmpty } from "lodash";
import { Plus } from "lucide-react";
import moment from "moment";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import CreatableSelect from "react-select/creatable";
import { toast } from "sonner";
import * as Yup from "yup";

export const VOUCHER_TYPES: DropdownOption[] = [
    {
        label: "Incoming",
        value: "Incoming"
    },
    {
        label: "Outgoing",
        value: "Outgoing"
    }
]

export const MODE_OF_PAYMENT_FOR_PAYMENT_VOUCHER: DropdownOption[] = [
    {
        label: "Cash",
        value: "Cash"
    },
    {
        label: "Bank Draft",
        value: "Bank Draft"
    },
    {
        label: "Online Payment",
        value: "Online Payment"
    },
    {
        label: "Cheque",
        value: "Cheque"
    }
]

const accoutSelectionValuesMods = [
    "Cash", "Online Payment", "Cheque"
]

const NewPaymentVoucherPage = () => {
    const navigate = useNavigate()
    const { moneyHandler, headerHandler, actionHandler } = useCustomTable()
    const [entries, setEntries] = useState<any>([])

    const { createDoc, loading } = useFrappeCreateDoc({
        invalidateKeys: [PAYMENT_VOUCHER_TAGS.LIST]
    });

    const { data, isLoading } = useFrappeGetCall(
        PAYMENT_VOUCHER.GET_SUGGESTIONS_FOR_RELATED_PARTY_FOR_DD,
        {},
        PAYMENT_VOUCHER_TAGS.GET_SUGGESTIONS_FOR_RELATED_PARTY_FOR_DD
    )

    const suggestions = get(data, 'message', [])

    const formik = useFormik({
        initialValues: {
            is_from_quick_entry: true,
            charge_stamp_charges: false,
            posting_date: moment().format("YYYY-MM-DD"),
            reference_date: moment().format("YYYY-MM-DD")
        },
        validationSchema: Yup.object({
            posting_date: Yup.string().required("Posting Date is required"),
            voucher_type: Yup.string().required("Voucher Type is required"),
            mode_of_payment: Yup.string().required("Mode of Payment is required"),
            remarks: Yup.string().required("Remarks is required"),
            regular_account: Yup.string().test(
                'regular_account',
                'This field is required for quick entries',
                function (value) {
                    const isQuickEntry = this.resolve(Yup.ref('is_from_quick_entry'));
                    const modeOfPayment = this.resolve(Yup.ref('mode_of_payment'));

                    if (isQuickEntry && modeOfPayment === 'Bank Draft') {
                        return !!value;
                    }

                    return true
                }
            ),
            contra_account: Yup.string()
                .test('contra_account', "This field is required for quick entries", function (value: any) {
                    const isQuickEntry = this.resolve(Yup.ref('is_from_quick_entry'))

                    return !isQuickEntry || !!value
                }),
            quick_entry_value: Yup.string()
                .test('quick_entry_value', "Amount is required for quick entries", function (value: any) {
                    const isQuickEntry = this.resolve(Yup.ref('is_from_quick_entry'))

                    return !isQuickEntry || !!value
                }),
        }),
        onSubmit: (values: any) => {
            const isQuickEntry = Boolean(values?.is_from_quick_entry)

            if (isEmpty(entries) && !isQuickEntry) {
                toast.warning("Please add accounting entries")
                return
            }

            if ((entries.length < 2) && !isQuickEntry) {
                toast.error("Please add valid accounting entries")
                return
            }

            toast.promise(createDoc("Payment Voucher", {
                ...values,
                lines: entries
            }), {
                loading: "Saving...",
                error: (error: Error) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success(res: any) {
                    const docName = res?.name
                    const navigationPath = docName ? `/app/payment-voucher/${docName}` : "/app/payment-voucher"
                    navigate(navigationPath, { replace: true })
                    return "Payment Voucher created successfully";
                }
            });
        }
    });

    const { call: getDefaultToAccount, loading: loadingDefaultAccount } = useFrappePostCall(BULK_PAYMENTS.GET_DEFAULT_ACCOUNT, {});
    const mod = get(formik, 'values.mode_of_payment')

    useEffect(() => {
        formik.setFieldValue('account', "")
        if (formik.values.mode_of_payment) {
            getDefaultToAccount({ mop: formik.values.mode_of_payment }).then((value: any) => {
                const account: any = get(value, 'message')

                if (account) {
                    formik.setFieldValue('account', account)
                }
            })
        }
    }, [mod])

    useEffect(() => {
        setEntries([])
    }, [])

    useEffect(() => {
        if (formik.values?.is_from_quick_entry) {
            formik.setFieldValue("regular_account", "")
            formik.setFieldValue("contra_account", "")
        }
    }, [formik.values.voucher_type, formik.values.mode_of_payment])

    const formValues = formik.values as any
    const isQuickEntry = Boolean(formik.values?.is_from_quick_entry)
    const enableAcoountSelection = accoutSelectionValuesMods.includes(mod) && isQuickEntry

    const isIncomingCash = isQuickEntry && (formValues?.voucher_type === "Incoming" && accoutSelectionValuesMods.includes(mod))
    const isOutgoingCash = isQuickEntry && (formValues?.voucher_type === "Outgoing" && accoutSelectionValuesMods.includes(mod))
    const isIncomingBank = isQuickEntry && (formValues?.voucher_type === "Incoming" && !accoutSelectionValuesMods.includes(mod))
    const isOutgoingBank = isQuickEntry && (formValues?.voucher_type === "Outgoing" && !accoutSelectionValuesMods.includes(mod))

    const pageActions: PageHeaderActions = [
        {
            text: "Save",
            onClick: formik.submitForm,
            buttonVariant: "default"
        },
        {
            text: "Cancel",
            onClick: () => {
                formik.resetForm()
                setEntries([])
            },
            buttonVariant: "destructive"
        }
    ]

    const entryFormik = useFormik({
        initialValues: {},
        validationSchema: Yup.object({
            account: Yup.string().required("Account is required"),
        }),
        onSubmit(val: any) {
            const credit = get(val, "credit", 0) || 0
            const debit = get(val, "debit", 0) || 0

            setEntries((prev: any) => [...prev, { account: val.account, credit, debit }])
            entryFormik.resetForm()
        }
    })

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "account",
            header: "Account"
        },
        {
            accessorKey: "1",
            header: "",
            cell(ctx) {
                return <div className="w-[500px]"></div>
            }
        },
        {
            accessorKey: "credit",
            header(ctx) {
                return headerHandler("Credit Amount", "end")
            },
            cell(ctx) {
                return (
                    <div className="text-end">
                        {currencyFormatter(ctx.getValue() as any)}
                    </div>
                )
            },
        },
        {
            accessorKey: "debit",
            header(ctx) {
                return headerHandler("Debit Amount", "end")
            },
            cell(ctx) {
                return moneyHandler({
                    accessorKey: "debit",
                    context: ctx,
                    align: "end"
                })
            },
        },
        {
            accessorKey: "_",
            header(ctx) {
                return headerHandler("Actions", "end")
            },
            cell(ctx) {
                return (
                    <div className="float-end">
                        {actionHandler([
                            {
                                text: "Delete",
                                className: "text-red-500",
                                onClick: () => {
                                    const index = ctx.row.index
                                    setEntries((prev: any) => {
                                        const newEntries = [...prev]
                                        newEntries.splice(index, 1)
                                        return newEntries
                                    })
                                },

                            },
                        ])}
                    </div>
                )
            }
        }
    ]

    const getTotal = (key: string) => {
        return entries.reduce((acc: number, curr: any) => {
            return acc + getNumber(curr[key])
        }, 0)
    }

    const summaryLine = (
        <TableRow>
            <TableCell colSpan={2} key={"12jnj"}>
                <p className="font-bold"> Total</p>
            </TableCell>
            <TableCell key={"323hgh"}>
                <p className="font-bold text-end">{currencyFormatter(getTotal("credit"))}</p>
            </TableCell>
            <TableCell key={"434323"}>
                <p className={`font-bold text-end`}>{currencyFormatter(getTotal("debit"))}</p>
            </TableCell>
        </TableRow>
    )

    return (
        <>
            <PageHeader enableBackButton isLoading={loading} title="Payment Voucher" subtitle="Account" actions={pageActions} />

            {/* <Panel disabled={loading} title="General Information"> */}
            <div className="bg-white p-3 rounded-lg border w-full">
                <p className="font-semibold mb-2">General Information</p>
                <FormCheckBox name="is_from_quick_entry" label="Quick Entry" formik={formik} />
                <FormCheckBox classNames="mt-1" name="charge_stamp_charges" label="Stamp Charges" formik={formik} />

                <div className="grid grid-cols-4 gap-3 mt-3 z-50">
                    <FormInput isRequired name="posting_date" label="Posting Date" type="date" formik={formik} />
                    <FormInput isRequired name="reference_date" label="Reference Date" type="date" formik={formik} />
                    <FormInput name="reference_no" label="Reference No" type="text" formik={formik} />

                    <FormDropDown
                        label="Voucher Type"
                        name="voucher_type"
                        options={VOUCHER_TYPES}
                        formik={formik}
                        isRequired />

                    <FormDropDown
                        label="Mode of Payment"
                        name="mode_of_payment"
                        method={PAYMENT_ENTRY.GET_MODE_OF_PAYMENT}
                        methodBody={{}}
                        formik={formik}
                        isRequired />

                    {enableAcoountSelection && <FormDropDown
                        label="Account"
                        name="account"
                        isDisabled={loadingDefaultAccount}
                        method={BULK_PAYMENTS.GET_PAID_TO_ACCOUNTS_BASED_ON_MOP}
                        methodBody={{
                            mop: formik.values.mode_of_payment
                        }}
                        swrKey={formik.values?.mode_of_payment}
                        formik={formik}
                    />
                    }
                    <div className="flex flex-col z-[100000]">
                        <p className="">Related Party</p>
                        <CreatableSelect
                            isMulti={false}
                            isLoading={isLoading}
                            isClearable
                            styles={{
                                control: (base: any, state: any) => ({
                                    ...base,
                                    boxShadow: state.isFocused ? "none" : base.boxShadow,
                                    borderColor: state.isFocused ? "gray" : base.borderColor,
                                    "&:hover": { borderColor: "gray" },
                                }),
                                menu: (base: any) => ({
                                    ...base,
                                    zIndex: 9999,
                                }),
                                option: (base: any, { isFocused }: any) => ({
                                    ...base,
                                    backgroundColor: isFocused ? "#f3f4f6" : "white",
                                    color: "black",
                                }),
                            }}
                            name="related_party"
                            options={suggestions}
                            onChange={(selectedOption: any) => formik.setFieldValue("related_party", selectedOption?.label)}
                            classNames={{
                                container: () => 'w-full border border-gray-50 !rounded-full z-[10000] focus:outline-none',
                            }}
                        />
                    </div>
                </div>
            </div>
            {/* </Panel> */}

            <Panel topPadding disabled={loading} title="Specific Information" classNames="flex flex-col gap-3">
                <div className="col-span-4 grid grid-cols-4 gap-3">

                    {(isIncomingCash) && (
                        <FormDropDown
                            label={'From'}
                            name="contra_account"
                            formik={formik}
                            method={PAYMENT_VOUCHER.GET_CONTRA_ACCOUNT_LIST}
                            swrKey={PAYMENT_VOUCHER_TAGS.GET_CONTRA_ACCOUNT_LIST}
                            isRequired />
                    )}

                    {(isIncomingBank) && (
                        <>
                            <FormDropDown
                                label={'From'}
                                name="contra_account"
                                formik={formik}
                                method={PAYMENT_VOUCHER.GET_CONTRA_ACCOUNT_LIST}
                                swrKey={PAYMENT_VOUCHER_TAGS.GET_CONTRA_ACCOUNT_LIST}
                                isRequired />

                            <FormDropDown
                                label={'To'}
                                name="regular_account"
                                formik={formik}
                                method={PAYMENT_VOUCHER.GET_BANK_ACCOUNT_LIST}
                                swrKey={PAYMENT_VOUCHER_TAGS.GET_BANK_ACCOUNT_LIST}
                                isRequired />
                        </>
                    )}

                    {(isOutgoingCash) && (
                        <FormDropDown
                            label={'To'}
                            name="contra_account"
                            formik={formik}
                            method={PAYMENT_VOUCHER.GET_CONTRA_ACCOUNT_LIST}
                            swrKey={PAYMENT_VOUCHER_TAGS.GET_CONTRA_ACCOUNT_LIST}
                            isRequired />
                    )}

                    {(isOutgoingBank) && (
                        <>
                            <FormDropDown
                                label={'From'}
                                name="regular_account"
                                formik={formik}
                                method={PAYMENT_VOUCHER.GET_BANK_ACCOUNT_LIST}
                                swrKey={PAYMENT_VOUCHER_TAGS.GET_BANK_ACCOUNT_LIST}
                                isRequired />
                            <FormDropDown
                                label={'To'}
                                name="contra_account"
                                formik={formik}
                                method={PAYMENT_VOUCHER.GET_CONTRA_ACCOUNT_LIST}
                                swrKey={PAYMENT_VOUCHER_TAGS.GET_CONTRA_ACCOUNT_LIST}
                                isRequired />
                        </>

                    )}

                    {isQuickEntry && (
                        <FormInput isRequired name="quick_entry_value" label="Amount" type="number" formik={formik} />
                    )}
                </div>
                <FormTextArea name="remarks" isRequired label="Payment Remarks" formik={formik} />
            </Panel>

            {!isQuickEntry && (
                <div className="mt-3">
                    <Panel disabled={loading} title="Accounting Entries">
                        <div className="grid grid-cols-4 gap-3">
                            <FormDropDown
                                label="Account"
                                name="account"
                                method={PAYMENT_VOUCHER.GET_ACCOUNT_LIST}
                                methodBody={{}}
                                formik={entryFormik}
                                isRequired />

                            <FormInput name="credit" label="Credit" placeholder="0" type="number" formik={entryFormik} />
                            <FormInput name="debit" label="Debit" placeholder="0" type="number" formik={entryFormik} />
                        </div>

                        <div className="flex justify-end w-full gap-3 mt-3">
                            <Button size={"sm"} className="flex pl-2" variant={"outline"}
                                onClick={entryFormik.submitForm}>
                                <Plus className="h-4" /> Add Line
                            </Button>
                        </div>

                        <CustomTable
                            isLoading={loading}
                            searchable={false}
                            showColumnFilters={false}
                            columns={columns}
                            data={entries || []}
                            disableExport
                            summaryRow={summaryLine}
                            pagination={false} />
                    </Panel>
                </div>
            )}
        </>
    )
}

export default NewPaymentVoucherPage
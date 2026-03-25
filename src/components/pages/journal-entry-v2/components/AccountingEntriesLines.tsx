import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import { Panel } from "@/components/common/panel/Panel.tsx";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { Button } from "@/components/ui/button.tsx";
import { COMMON_METHODS, JOURNAL_ENTRY_METHODS } from "@/consts/methods.consts.ts";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { get } from "lodash";
import { Plus } from "lucide-react";
import React, { useEffect, useState } from "react";
import { TableCell, TableRow } from "@/components/ui/table";
import * as Yup from "yup";
import { stringIsEmpty } from "@/utils/utils";
import { useFrappeGetCall } from "frappe-react-hooks";
import { useSwrKey } from "@/components/hooks/useSwrKey";
import { JOURNAL_ENTRY_TAGS } from "@/consts/tag.consts";
interface IProps {
    parentFormik: any,
    loading: any
}

const AccountingEntriesLines: React.FC<IProps> = ({ parentFormik, loading }) => {

    const { actionHandler, sortHandler, moneyHandler } = useCustomTable()

    const tableData = get(parentFormik.values, 'accounting_entries', [])

    const onSubmitHandler = (values: any) => {
        parentFormik.setFieldValue('accounting_entries', [{
            account: values?.account,
            party_type: values?.party_type,
            party: values?.party,
            debit_in_account_currency: values?.debit_in_account_currency,
            credit_in_account_currency: values?.credit_in_account_currency,
        }, ...tableData])

        formik.resetForm()
    }

    const formik = useFormik({
        initialValues: {
            account: "",
            party_type: ""
        },
        validationSchema: Yup.object({
            account: Yup.string().required("Account is required"),
        }),
        onSubmit: onSubmitHandler
    });

    const { data: _data }: any = useFrappeGetCall(JOURNAL_ENTRY_METHODS.GET_PARTY_TYPE,
        { account: formik?.values?.account }, useSwrKey(JOURNAL_ENTRY_TAGS.PARTY_TYPE_FOR_JOURNAL_ENTRY, formik?.values?.account || ""));

    const partyTypeValue = get(_data, "message.party_type", "")

    useEffect(() => {
        if (partyTypeValue) {
            formik.setFieldValue("party_type", partyTypeValue);
        }
    }, [partyTypeValue]);

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "account",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Account',
                })
            },
        },
        {
            accessorKey: "party_type",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Party Type',
                })
            },
            cell(ctx) {
                const value: any = ctx.row.getValue("party_type")
                return <div className="flex justify-start ">
                    {stringIsEmpty(value)}
                </div>
            }
        },
        {
            accessorKey: "party",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Party',
                })
            },
            cell(ctx) {
                const value: any = ctx.row.getValue("party")
                return <div className="flex justify-start ">
                    {stringIsEmpty(value)}
                </div>
            }
        },
        {
            accessorKey: "debit_in_account_currency",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Debit',
                    align: 'end'
                })
            },
            cell(ctx) {
                const value = ctx.row.getValue("debit_in_account_currency")
                return (
                    <div className="flex justify-end">
                        {value ? moneyHandler({
                            context: ctx,
                            accessorKey: 'debit_in_account_currency',
                        }) : "LKR 0.00"}
                    </div>
                );
            }
        },
        {
            accessorKey: "credit_in_account_currency",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Credit',
                    align: 'end'
                })
            },
            cell(ctx) {
                const value = ctx.row.getValue("credit_in_account_currency")
                return (

                    <div className="flex justify-end">
                        {value ? moneyHandler({
                            context: ctx,
                            accessorKey: 'credit_in_account_currency',
                        }) : "LKR 0.00"}
                    </div>
                );
            }
        },
        {
            accessorKey: "_",
            header() {
                return (
                    <div className="float-end">Actions</div>
                )
            },
            cell(ctx) {
                return (
                    <div className="float-end">
                        {actionHandler([
                            {
                                text: "Delete",
                                className: "text-red-500",
                                onClick: () => {
                                    let accounting_entries = structuredClone(get(parentFormik.values, 'accounting_entries'))
                                    const index = ctx.row.index
                                    accounting_entries.splice(index, 1);
                                    parentFormik.setFieldValue('accounting_entries', accounting_entries)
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
            <Panel title="Accounting Entries">
                <div className="grid grid-cols-4 gap-3">
                    <FormDropDown
                        isRequired
                        label="Account"
                        name="account"
                        formik={formik}
                        method={JOURNAL_ENTRY_METHODS.GET_ACCOUNT_LIST_DD}
                        methodBody={{}}
                        swrConfig={{ revalidateIfStale: true }}
                    />

                    <FormSearchableDropdown
                        isDisabled={loading}
                        label="Party Type"
                        name="party_type"
                        formik={formik}
                        method={COMMON_METHODS.SEARCH}
                        swrKey={useSwrKey(JOURNAL_ENTRY_TAGS.PARTY_TYPE_LIST_DD, formik?.values?.account) as any}
                        methodBody={{
                            doctype: "DocType",
                            reference_doctype: "Journal Entry Account",
                            ignore_user_permissions: 0,
                            limit_page_length: 10,
                            query: "erpnext.setup.doctype.party_type.party_type.get_party_type",
                        }}
                    />

                    <FormSearchableDropdown
                        isDisabled={loading}
                        label="Party"
                        name="party"
                        formik={formik}
                        method={COMMON_METHODS.SEARCH}
                        swrKey={useSwrKey(JOURNAL_ENTRY_TAGS.PARTY, formik?.values?.party_type, formik?.values?.account) as any}
                        methodBody={{
                            doctype: formik.values.party_type,
                            reference_doctype: "Journal Entry Account",
                            ignore_user_permissions: 0,
                            limit_page_length: 10,
                        }}
                    />

                    <FormInput
                        label="Debit"
                        formik={formik}
                        type="number"
                        name="debit_in_account_currency"
                    />

                    <FormInput
                        label="Credit"
                        type="number"
                        formik={formik}
                        name="credit_in_account_currency"
                    />
                </div>

                <div className="flex justify-end w-full gap-3 mt-3">
                    <Button size={"sm"} className="flex gap-2 pl-2" variant="outline"
                        onClick={formik.submitForm}>
                        <Plus className="h-4" /> Add Line
                    </Button>
                </div>

                <CustomTable
                    disableExport
                    summaryRow={<SummaryLine tableData={tableData} />}
                    isLoading={loading}
                    searchable={false}
                    pagination={false}
                    showColumnFilters={false}
                    columns={columns}
                    data={tableData}
                />
            </Panel>
        </>
    )
}

const SummaryLine = ({ tableData = [] }: any) => {
    const [lineSummary, setLineSummary]: any = useState({ "total_debit": 0, "total_credit": 0 })

    const moneyFormatter = (amount: any) => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "LKR",
        }).format(amount)
    }

    useEffect(() => {
        let totalDebit = 0;
        let totalCredit = 0;

        tableData.forEach((item: any) => {
            totalDebit += parseFloat(item.debit_in_account_currency || 0);
            totalCredit += parseFloat(item.credit_in_account_currency || 0);
        });

        const formattedTotalDebit = moneyFormatter(totalDebit);
        const formattedTotalCredit = moneyFormatter(totalCredit);

        setLineSummary({
            "total_debit": formattedTotalDebit,
            "total_credit": formattedTotalCredit
        })

    }, [JSON.stringify(tableData)])

    return (
        <TableRow>
            <TableCell colSpan={3} key={"total-label"}>
                <p className="font-bold">Total</p>
            </TableCell>
            <TableCell key={"total-debit"}>
                <div className="flex justify-end">
                    <p className="font-bold text-green-700">{get(lineSummary, 'total_debit', 0)}</p>
                </div>
            </TableCell>
            <TableCell key={"total-credit"}>
                <div className="flex justify-end">
                    <p className="font-bold text-green-700">{get(lineSummary, 'total_credit', 0)}</p>
                </div>
            </TableCell>
            <TableCell key={"actions-spacer"}>
            </TableCell>
        </TableRow>
    )
}

export default AccountingEntriesLines


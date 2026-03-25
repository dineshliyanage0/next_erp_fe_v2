import { CustomTable } from "@/components/common/custom-table/CustomTable";
import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader";
import { Panel } from "@/components/common/panel/Panel";
import { useCustomTable } from "@/components/hooks/useCustomTable";
import { useRequestData } from "@/components/hooks/useRequestData";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters";
import { BANK_TRANSACTION } from "@/consts/methods.consts";
import { BANK_TRANSACTION_TAG } from "@/consts/tag.consts";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { useFrappeGetCall } from "frappe-react-hooks";
import { get } from "lodash";
import { useNavigate } from "react-router-dom";

const initialArgs = {
    limit: 15,
    orderBy: {
        field: 'status',
        order: 'desc',
    }
}

const BankTransactionListPage = () => {

    const { sortHandler, linkHandler, badgeHandler, cellHandler, moneyHandler } = useCustomTable()
    const { payload, setRequestData } = useRequestData();
    const navigate = useNavigate();

    const {
        data: _data,
        isLoading,
        isValidating,
    } = useFrappeGetCall<any>(BANK_TRANSACTION.GET_LIST, { filters: payload.args }, payload.swrKey)

    const data = get(_data, 'message', []) || []
    const loading: boolean = isLoading || isValidating

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'ID'
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        const id: string = ctx.row.getValue("name")
                        navigate(id)
                    }
                })
            }
        },
        {
            accessorKey: "status",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Status'
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    colorSchema: statusColorSchema,
                    accessorKey: "status"
                }
                )
            }
        },
        // {
        //     accessorKey: "party_type",
        //     header(ctx) {
        //         return sortHandler({
        //             context: ctx,
        //             text: 'Party Type'
        //         })
        //     },
        //     cell(ctx) {
        //         return cellHandler({
        //             context: ctx,
        //             accessorKey: "party_type"
        //         }
        //         )
        //     }
        // },
        // {
        //     accessorKey: "Party",
        //     header(ctx) {
        //         return sortHandler({
        //             context: ctx,
        //             text: 'Party'
        //         })
        //     },
        //     cell(ctx) {
        //         return cellHandler({
        //             context: ctx,
        //             accessorKey: "Party"
        //         }
        //         )
        //     }
        // },
        {
            accessorKey: "bank_account",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Bank Account'
                })
            }
        },
        {
            accessorKey: "deposit",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Deposit',
                    align: 'end'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'deposit',
                    align: 'end'
                })
            }
        },
        {
            accessorKey: "withdrawal",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Withdrawal',
                    align: 'end'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'withdrawal',
                    align: 'end'
                })
            }
        },
        {
            accessorKey: "allocated_amount",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Allocated Amount',
                    align: 'end'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'allocated_amount',
                    align: 'end'
                })
            }
        },
        {
            accessorKey: "unallocated_amount",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Unallocated Amount',
                    align: 'end'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'unallocated_amount',
                    align: 'end'
                })
            }
        }
    ]

    const formik = useFormik({
        initialValues: {
            name: null,
            status: null
        },
        onSubmit: () => { },
    })

    const tableFilters: CustomTableFilterType[] = [
        {
            label: "ID",
            fieldName: "name",
            filterCondition: ["name", "like"],
            element: <FormInput placeholder="ID" formik={formik} name="name" />
        },
        {
            label: "Status",
            fieldName: "status",
            filterCondition: ["status", "="],
            element: <FormDropDown placeholder="Status" formik={formik} name="status" options={statusDDOptions}
            />
        }
    ]

    const pageActions: PageHeaderActions = [
        {
            text: "Add Item",
            onClick: () => {
                navigate("new")
            },
            buttonVariant: "default"
        }
    ]

    return (<>
        <PageHeader title="Bank Transactions" subtitle="Accounting" actions={[]} />
        <Panel>
            <CustomTable
                containerClassName="overflow-y-auto max-h-[calc(100vh-255px)]"
                virtualized
                filterConfig={{
                    initialArgs:initialArgs,
                    filterFormik: formik,
                    filters: tableFilters,
                    swrKeyPrefix: BANK_TRANSACTION_TAG.LIST,
                    setRequestData
                }}
                searchable={true}
                isLoading={loading}
                columns={columns}
                data={data} />
        </Panel>
    </>
    )
}

export default BankTransactionListPage


const statusColorSchema = {
    Pending: "yellow",
    Settled: "blue",
    Unreconciled: "red",
    Reconciled: "green",
    Cancelled: "orange"
}

const statusDDOptions = [
    {
        label: 'Pending', value: "Pending"
    },
    {
        label: 'Settled', value: "Settled"
    },
    {
        label: 'Unreconciled', value: "Unreconciled"
    },
    {
        label: 'Reconciled', value: "Reconciled"
    },
    {
        label: 'Cancelled', value: "Cancelled"
    },
]
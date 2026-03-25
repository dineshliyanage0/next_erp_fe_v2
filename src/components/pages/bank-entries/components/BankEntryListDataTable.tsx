import { CustomTable } from "@/components/common/custom-table/CustomTable";
import FormDatePicker from "@/components/common/form-components/FormDatePicker";
import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import { useCustomTable } from "@/components/hooks/useCustomTable";
import useIsLoading from "@/components/hooks/useIsLoading";
import { useRequestData } from "@/components/hooks/useRequestData";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters";
import { BANK_ENTRIES } from "@/consts/methods.consts";
import { docStatusColorSchema, docStatusFilterList, docStatusMapper } from "@/consts/schema.consts";
import { BANK_ENTRIES_TAGS } from "@/consts/tag.consts";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { useFrappeGetCall } from "frappe-react-hooks";
import { get } from "lodash";
import { useNavigate } from "react-router-dom";

const initialArgs = {
    limit: 15,
    fields: [],
    orderBy: {
        field: 'B.creation',
        order: 'desc',
    },
}

const BankEntryListDataTable = () => {
    const { payload, setRequestData } = useRequestData();
    const navigate = useNavigate();
    const { linkHandler, sortHandler, moneyHandler, badgeHandler } = useCustomTable()

    const { data: _data, isLoading, isValidating }: any = useFrappeGetCall(BANK_ENTRIES.GET_LIST,
        { filters: payload.args }, payload.swrKey);

    const loading: boolean = useIsLoading(isLoading, isValidating)
    const data = get(_data, 'message', [])

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'ID',
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(ctx.row.getValue("name"))
                    }
                })
            }
        },
        {
            accessorKey: "posting_date",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Posting Date'
                })
            }
        },
        {
            accessorKey: "source_account",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'From Account'
                })
            }
        },
        {
            accessorKey: "destination_account",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'To Account'
                })
            }
        },
        {
            accessorKey: "remark",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Remark'
                })
            }
        },
        {
            accessorKey: "docstatus",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Doc Status'
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    mapper: docStatusMapper,
                    colorSchema: docStatusColorSchema

                })
            }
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
                    align: 'end'
                })
            }
        }
    ]

    const formik = useFormik({
        initialValues: {
            item_group: null,
            name: null
        },
        onSubmit: () => {
        },
    })

    const tableFilters: CustomTableFilterType[] = [
        {
            label: "From Account",
            fieldName: "source_account",
            filterCondition: ["B.source_account", "="],
            element: <FormDropDown method={BANK_ENTRIES.GET_SOURCE_ACCOUNTS}
                swrKey={BANK_ENTRIES_TAGS.VIEW_SOURCE_ACCOUNT_DD}
                swrConfig={{ revalidateIfStale: true }}
                placeholder="From Account"
                formik={formik}
                name="source_account" />
        },
        {
            label: "To Account",
            fieldName: "destination_account",
            filterCondition: ["B.destination_account", "="],
            element: <FormSearchableDropdown
                method={BANK_ENTRIES.GET_DESTINATION_ACCOUNTS} methodBody={{}}
                swrKey={BANK_ENTRIES_TAGS.VIEW_DESTINATION_ACCOUNT_DD}
                swrConfig={{ revalidateIfStale: true }}
                placeholder="To Account" formik={formik}
                name="destination_account" />
        },
        {
            label: "Status",
            fieldName: "docstatus",
            filterCondition: ["B.docstatus", "="],
            element: <FormDropDown
                options={docStatusFilterList}
                placeholder="Status"
                formik={formik}
                name="docstatus"
            />
        },
        {
            label: "Posting Date",
            fieldName: "posting_date",
            filterCondition: ["posting_date", "="],
            element: <FormDatePicker placeHolder="Posting Date" formik={formik} name="posting_date" />
        },
    ]

    return (
        <>
            <CustomTable
                containerClassName="overflow-y-auto max-h-[calc(100vh-255px)]"
                virtualized
                filterConfig={{
                    initialArgs,
                    filterFormik: formik,
                    filters: tableFilters,
                    swrKeyPrefix: BANK_ENTRIES_TAGS.LIST,
                    setRequestData
                }}
                isLoading={loading} columns={columns} data={data || []} />
        </>
    )
}

export default BankEntryListDataTable

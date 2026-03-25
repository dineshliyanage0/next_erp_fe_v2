import {useCustomTable} from "@/components/hooks/useCustomTable.tsx";
import {useRequestData} from "@/components/hooks/useRequestData.tsx";
import {useNavigate} from "react-router-dom";
import {useFrappeGetCall} from "frappe-react-hooks";
import {get} from "lodash";
import {ColumnDef} from "@tanstack/react-table";
import {docStatusColorSchemaV2, docStatusFilterList, docStatusMapper} from "@/consts/schema.consts.ts";
import {useFormik} from "formik";
import {CustomTableFilterType} from "@/components/hooks/useTableFilters.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import {CustomTable} from "@/components/common/custom-table/CustomTable.tsx";
import {PETTY_CASH_TAGS} from "@/consts/tag.consts.ts";
import {COMMON, PETTY_CASH} from "@/consts/methods.consts.ts";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown.tsx";
import {dateFormatter} from "@/utils/utils.ts";

const initialArgs = {
    limit: 15,
    orderBy: {
        field: 'TPCR.creation',
        order: 'desc',
    }
}

const PettyCashList = () => {
    const navigate = useNavigate();
    const {sortHandler, badgeHandler, linkHandler, moneyHandler} = useCustomTable()
    const {payload, setRequestData} = useRequestData();

    const {data, isLoading}: any = useFrappeGetCall(PETTY_CASH.LIST, {filters: payload.args}, payload.swrKey);

    const tableData = get(data, "message", [])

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
                        navigate(`/app/petty-cash/${ctx.row.original?.name}`)
                    }
                })
            }
        },
        {
            accessorKey: "shift",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Shift',
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(`/app/shift/${ctx.row.getValue("shift")}`)
                    }
                })
            }
        },
        {
            accessorKey: "type",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Type'
                })
            }
        },
        {
            accessorKey: "title",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Purpose'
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
                    colorSchema: docStatusColorSchemaV2,
                    mapper: docStatusMapper,

                })
            }
        },
        {
            accessorKey: "creation",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Date'
                })
            },
            cell(ctx) {
                return (
                    <div className="flex">
                        {dateFormatter(ctx.row.getValue("creation"))}
                    </div>
                )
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
                    align: "end",
                    accessorKey: "amount"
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
            label: "Shift",
            fieldName: "shift",
            filterCondition: ["TPCR.shift", "="],
            element: <FormDropDown placeholder="Shift" name="shift" formik={formik} method={PETTY_CASH.GET_SHIFT_LIST}/>
        },
        {
            label: "Type",
            fieldName: "type",
            filterCondition: ["type", "="],
            element: <FormDropDown placeholder="Type" options={typeOptions} formik={formik} name="type"/>
        },
        {
            label: "Purpose",
            fieldName: "purpose",
            filterCondition: ["purpose", "="],
            element: <FormSearchableDropdown placeholder="Purpose" name="purpose" formik={formik}
                                             swrConfig={{revalidateIfStale: true}} method={COMMON.SEARCH} methodBody={{
                "doctype": "Petty Cash Expense Purpose",
                "reference_doctype": "Petty Cash Record"
            }} swrKey="get-purpose-list"/>
        },
        {
            label: "Doc Status",
            fieldName: "docstatus",
            filterCondition: ["TPCR.docstatus", "="],
            element: <FormDropDown placeholder="Doc Status" formik={formik} name="docstatus"
                                   options={docStatusFilterList}/>
        },
    ]

    return (
        <>
            <CustomTable filterConfig={{
                initialArgs,
                filterFormik: formik,
                filters: tableFilters,
                swrKeyPrefix: PETTY_CASH_TAGS.LIST,
                setRequestData
            }} isLoading={isLoading} columns={columns} data={tableData}/>
        </>
    )
}

export default PettyCashList

const typeOptions = [
    {
        label: "Pumper",
        value: "Pumper"
    },
    {
        label: "Flot",
        value: "Flot"
    }
]
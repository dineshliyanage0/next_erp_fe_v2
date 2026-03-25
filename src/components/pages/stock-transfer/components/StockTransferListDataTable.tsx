import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import useIsLoading from "@/components/hooks/useIsLoading.ts";
import { useRequestData } from "@/components/hooks/useRequestData.tsx";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters.tsx";
import { STOCK_TRANSFER } from "@/consts/methods.consts.ts";
import { docStatusColorSchema, docStatusFilterList, docStatusMapper } from "@/consts/schema.consts.ts";
import { STOCK_ENTRY_TAGS } from "@/consts/tag.consts.ts";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { useFrappeGetCall } from "frappe-react-hooks";
import { get } from "lodash";
import { useNavigate } from "react-router-dom";

const initialArgs = {
    limit: 15,
    orderBy: {
        field: 'creation',
        order: 'desc',
    },
}

const StockTransferListDataTable = () => {
    const navigate = useNavigate();
    const { sortHandler, linkHandler, badgeHandler } = useCustomTable()
    const { payload, setRequestData } = useRequestData();

    const { data, isLoading, isValidating } = useFrappeGetCall(STOCK_TRANSFER.LIST, { filters: payload.args }, payload.swrKey)
    const loading: boolean = useIsLoading(isLoading, isValidating)

    const tableData = get(data, 'message', []) || []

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
            accessorKey: "docstatus",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Doc. Status',
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    mapper: docStatusMapper,
                    colorSchema: docStatusColorSchema
                })
            },
        },
        {
            accessorKey: "stock_entry_type",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Stock Entry Type',
                })
            },
        },
        {
            accessorKey: "posting_date",
            header(ctx) {
                return (
                    <div className="float-end">
                        {sortHandler({
                            context: ctx,
                            text: 'Posting Date'
                        })}
                    </div>
                )
            },
            cell(ctx) {
                return (
                    <div className="float-end">
                        {ctx.getValue() as string}
                    </div>
                )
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
            label: "ID",
            fieldName: "name",
            filterCondition: ["name", "like"],
            element: <FormInput placeholder="ID" formik={formik} name="name" />
        },
        {
            label: "Stock Entry Type",
            fieldName: "stock_entry_type",
            filterCondition: ["stock_entry_type", "="],
            element: <FormDropDown placeholder="Stock Entry Type" formik={formik} name="stock_entry_type"
                method={STOCK_TRANSFER.GET_STOCK_ENTRY_TYPE_LIST} />
        },
        {
            label: "Doc Status",
            fieldName: "docstatus",
            filterCondition: ["docstatus", "="],
            element: <FormDropDown placeholder="Doc Status" formik={formik} name="docstatus"
                options={docStatusFilterList} />
        }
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
                    swrKeyPrefix: STOCK_ENTRY_TAGS.STOCK_ENTRY_LIST,
                    setRequestData
                }}
                isLoading={loading}
                columns={columns}
                data={tableData} />
        </>
    )
}


export default StockTransferListDataTable
import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import { CellContext, ColumnDef } from "@tanstack/react-table";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { useNavigate } from "react-router-dom";
import { useFrappeGetCall } from "frappe-react-hooks";
import { get, isArray } from "lodash";
import useIsLoading from "@/components/hooks/useIsLoading.ts";
import { useRequestData } from "@/components/hooks/useRequestData.tsx";
import { SHIFT_TAG } from "@/consts/tag.consts.ts";
import { useFormik } from "formik";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters.tsx";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import FormDatePicker from "@/components/common/form-components/FormDatePicker.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import { SHIFT } from "@/consts/methods.consts.ts";
import { docStatusColorSchema, docStatusColorSchemaV2, docStatusFilterList, docStatusMapper } from "@/consts/schema.consts.ts";

const initialArgs = {
    limit: 15,
    orderBy: {
        field: 'creation',
        order: 'desc',
    }
}

const ShiftListDataTable = () => {
    const { sortHandler, linkHandler, badgeHandler, cellHandler } = useCustomTable()
    const navigate = useNavigate();
    const { payload, setRequestData } = useRequestData();

    const { data, isLoading, isValidating }: any = useFrappeGetCall(
        SHIFT.LIST,
        { filters: payload.args }, payload.swrKey
    );

    const loading: boolean = useIsLoading(isLoading, isValidating)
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
                        navigate(`${ctx.getValue()}`)
                    }
                })
            }
        },
        {
            accessorKey: "docstatus",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Document Status',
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
            accessorKey: "shift_period",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Period',
                    align: 'start'
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    accessorKey: "shift_period",
                    align: "start"
                })
            },
        },
        {
            accessorKey: "shift_date",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Date',
                    align: 'end'
                })
            },
            cell: ({ row }: CellContext<any, any>) => <div
                className="lowercase text-end">{row.getValue("shift_date")}</div>,
        },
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
            label: "Shift Period",
            fieldName: "shift_period",
            filterCondition: ["shift_period", "like"],
            element: <FormDropDown method={SHIFT.GET_SHIFT_PERIOD} placeholder="Shift Period" formik={formik}
                name="shift_period" />
        },
        {
            label: "Shift Date",
            fieldName: "shift_date",
            filterCondition: ["shift_date", "="],
            element: <FormDatePicker placeHolder="Date" formik={formik} name="shift_date" />
        },
        {
            label: "Status",
            fieldName: "docstatus",
            filterCondition: ["docstatus", "="],
            element: <FormDropDown options={docStatusFilterList} placeholder="Status" formik={formik}
                name="docstatus" />
        }
    ]

    return (
        <>
            <CustomTable
                virtualized
                containerClassName="overflow-y-auto max-h-[calc(100vh-255px)]"
                filterConfig={{
                    initialArgs,
                    filterFormik: formik,
                    filters: tableFilters,
                    minFilterCount: 3,
                    swrKeyPrefix: SHIFT_TAG.SHIFT_LIST,
                    setRequestData
                }} isLoading={loading} columns={columns} data={tableData} />
        </>
    )
}

export default ShiftListDataTable
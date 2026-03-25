import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import useIsLoading from "@/components/hooks/useIsLoading.ts";
import { useRequestData } from "@/components/hooks/useRequestData.tsx";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters.tsx";
import { PUMP } from "@/consts/methods.consts.ts";
import { PUMP_TAG } from "@/consts/tag.consts";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { useFrappeGetCall } from "frappe-react-hooks";
import { get } from "lodash";
import { useNavigate } from "react-router-dom";

const initialArgs = {
    limit: 15,
    orderBy: {
        field: 'name',
        order: 'desc',
    },
}

const PumpListDataTable = () => {
    const { sortHandler, linkHandler, cellHandler } = useCustomTable()
    const { payload, setRequestData } = useRequestData();
    const navigate = useNavigate();

    const { data, isLoading, isValidating }: any = useFrappeGetCall(
        PUMP.LIST, { filters: payload.args }, payload.swrKey);

    const loading: boolean = useIsLoading(isLoading, isValidating)
    const tableData: Array<any> = get(data, "message", [])

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "code",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Code',
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(`/app/pump/${ctx.getValue()}`)
                    }
                })
            }
        },
        {
            accessorKey: "title",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Pump Name'
                })
            },
        },
        {
            accessorKey: "item",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item Code'
                })
            },
        },
        {
            accessorKey: "item_name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item Name'
                })
            },
        },
        {
            accessorKey: "warehouse",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Warehouse'
                })
            },
            cell(ctx) {
                const value = ctx.getValue()
                if (value) {
                    return linkHandler({
                        context: ctx,
                        onClick: () => {
                            navigate(`/app/warehouse/${value}`)
                        }
                    })
                }

            }
        },

        {
            accessorKey: "current_reading",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Current Reading',
                    align: "end"
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    accessorKey: "current_reading",
                    align: "end"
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
            label: "Warehouse",
            fieldName: "warehouse",
            filterCondition: ["warehouse", "="],
            element: <FormDropDown placeholder="Warehouse" formik={formik} name="warehouse"
                method={PUMP.GET_WAREHOUSE_LIST} />
        },
        {
            label: "Pump Name",
            fieldName: "title",
            filterCondition: ["title", "like"],
            element: <FormInput placeholder="Pump Name" formik={formik} name="title" />
        },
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
                    swrKeyPrefix: PUMP_TAG.PUMP_LIST,
                    setRequestData
                }}
                isLoading={loading}
                columns={columns}
                data={tableData}
            />
        </>
    )
}

export default PumpListDataTable
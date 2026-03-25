import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { ColumnDef } from "@tanstack/react-table";
import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import { useNavigate } from "react-router-dom";
import { useFrappeGetDocList } from "frappe-react-hooks";
import { PRICE_LIST_TAGS } from "@/consts/tag.consts.ts";
import useIsLoading from "@/components/hooks/useIsLoading.ts";
import { useRequestData } from "@/components/hooks/useRequestData.tsx";
import { useFormik } from "formik";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters.tsx";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";

const initialArgs = {
    fields: ["name", "docstatus", "currency", "buying", "selling"],
    limit: 1000000,
    orderBy: {
        field: 'name',
        order: 'desc',
    },
}

const PriceListDataTable = () => {
    const { payload, setRequestData } = useRequestData();
    const navigate = useNavigate();
    const { sortHandler, badgeHandler, linkHandler, cellHandler } = useCustomTable()

    const { data = [], isValidating, isLoading } = useFrappeGetDocList("Price List",
        payload.args, payload.swrKey)

    const loading: boolean = useIsLoading(isLoading, isValidating)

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
            accessorKey: "buying",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Is Buying',

                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    mapper: Mapper,
                    colorSchema: ColorSchema
                })
            }
        },
        {
            accessorKey: "selling",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Is Selling',
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    mapper: Mapper,
                    colorSchema: ColorSchema
                })
            }
        },
        {
            accessorKey: "currency",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: "end",
                    text: 'Currency',
                })
            },
            cell: (ctx) => {
                return cellHandler({
                    align: "end",
                    context: ctx,
                    accessorKey: "currency"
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
            label: "ID",
            fieldName: "name",
            filterCondition: ["name", "like"],
            element: <FormInput placeholder="ID" formik={formik} name="name" />
        },
        // {
        //     label: "Type",
        //     fieldName: "name",
        //     filterCondition: ["name", "like"],
        //     element: <FormDropDown placeholder="Type" formik={formik} name="name"/>
        // },
    ]

    return (
        <>
            <CustomTable
                virtualized
                pagination={false}
                filterConfig={{
                    initialArgs,
                    filterFormik: formik,
                    filters: tableFilters,
                    swrKeyPrefix: PRICE_LIST_TAGS.PRICE_LIST,
                    setRequestData
                }} isLoading={loading} columns={columns} data={data} />
        </>
    )
}

const Mapper = {
    0: "No",
    1: "Yes"
}

const ColorSchema = {
    0: "red",
    1: "green"
}

export default PriceListDataTable
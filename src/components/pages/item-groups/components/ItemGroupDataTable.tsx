import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import useIsLoading from "@/components/hooks/useIsLoading.ts";
import { useRequestData } from "@/components/hooks/useRequestData.tsx";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters.tsx";
import { ITEM_GROUP_TAGS } from "@/consts/tag.consts.ts";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { useFrappeGetDocList } from "frappe-react-hooks";
import { useNavigate } from "react-router-dom";

const initialArgs = {
    fields: ["name", "parent_item_group"],
    limit: 15,
    orderBy: {
        field: 'name',
        order: 'desc',
    },
}

const ItemGroupDataTable = () => {
    const { payload, setRequestData } = useRequestData();
    const navigate = useNavigate();
    const { sortHandler, linkHandler } = useCustomTable()

    const { data = [], isValidating, isLoading } = useFrappeGetDocList("Item Group",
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
            accessorKey: "parent_item_group",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Parent Group',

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
                    swrKeyPrefix: ITEM_GROUP_TAGS.ITEM_GROUP,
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

export default ItemGroupDataTable
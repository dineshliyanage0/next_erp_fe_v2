import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import { useNavigate } from "react-router-dom";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { ColumnDef } from "@tanstack/react-table";
import { useFrappeGetCall, useFrappeGetDocList } from "frappe-react-hooks";
import { SUPPLIER_TAGS } from "@/consts/tag.consts.ts";
import useIsLoading from "@/components/hooks/useIsLoading.ts";
import { useRequestData } from "@/components/hooks/useRequestData.tsx";
import { useFormik } from "formik";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters.tsx";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import { SUPPLIER } from "@/consts/methods.consts.ts";
import { stringIsEmpty } from "@/utils/utils";
import { get } from "lodash";

const initialArgs = {
    limit: 15,
    orderBy: {
        field: 'creation',
        order: 'desc',
    },
}

const SupplierListDataTable = () => {
    const { payload, setRequestData } = useRequestData();
    const navigate = useNavigate();
    const { linkHandler, sortHandler, cellHandler } = useCustomTable()

    const { data: _data, isLoading, isValidating } = useFrappeGetCall(
        SUPPLIER.GET_LIST,
        { filters: payload.args },
        payload.swrKey)

    const data = get(_data, 'message', []) || []
    const loading: boolean = useIsLoading(isLoading, isValidating)

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Name',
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
            accessorKey: "supplier_group",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Supplier Group',
                })
            },
        },
        {
            accessorKey: "tax_id",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Tax No',
                    align: "end"
                })
            },
            cell(ctx) {
                const value = stringIsEmpty(get(ctx.row.original, 'tax_id'))
                return (
                    <div className="flex justify-end">
                        {value}
                    </div>
                )
            }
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
            label: "Name",
            fieldName: "name",
            filterCondition: ["name", "like"],
            element: <FormInput placeholder="Name" formik={formik} name="name" />
        },
        {
            label: "Supplier Group",
            fieldName: "supplier_group",
            filterCondition: ["supplier_group", "="],
            element: <FormDropDown placeholder="Supplier Group" formik={formik} name="supplier_group"
                method={SUPPLIER.GET_SUPPLIER_GROUP_LIST} />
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
                    swrKeyPrefix: SUPPLIER_TAGS.SUPPLIER_LIST,
                    setRequestData
                }} isLoading={loading} columns={columns} data={data} />
        </>
    )
}

export default SupplierListDataTable
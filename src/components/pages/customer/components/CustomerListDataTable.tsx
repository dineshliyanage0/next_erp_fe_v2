import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import useIsLoading from "@/components/hooks/useIsLoading.ts";
import { useRequestData } from "@/components/hooks/useRequestData.tsx";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters.tsx";
import { CUSTOMER } from "@/consts/methods.consts";
import { stringIsEmpty } from "@/utils/utils";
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
    }
}

const CustomerListDataTable = () => {
    const { sortHandler, linkHandler, cellHandler } = useCustomTable()
    const { payload, setRequestData } = useRequestData();
    const navigate = useNavigate();

    const {
        data: _data,
        isLoading,
        isValidating
    } = useFrappeGetCall<any>(CUSTOMER.GET_CUSTOMER_LIST, { filters: payload.args }, payload.swrKey)
    const data = get(_data, 'message', [])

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
            accessorKey: "customer_type",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Type',
                })
            },
        },
        {
            accessorKey: "customer_group",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Customer Group',
                })
            },
            cell(ctx) {
                if (ctx.getValue()) return cellHandler({
                    context: ctx,
                    accessorKey: "customer_group",
                    align: "start",
                })

                return (
                    <p>N/A</p>
                )
            }
        },
        {
            accessorKey: "territory",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Territory',
                    align: "start"
                })
            },
            cell(ctx) {
                if (ctx.getValue()) return cellHandler({
                    context: ctx,
                    accessorKey: "territory",
                    align: "start",
                })

                return (
                    <p>N/A</p>
                )
            }
        },
        {
            accessorKey: "tax_id",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Tax No.',
                    align: 'end'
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
            filterCondition: ["C.name", "like"],
            element: <FormInput placeholder="Name" formik={formik} name="name" />
        },
        {
            label: "Type",
            fieldName: "customer_type",
            filterCondition: ["C.customer_type", "="],
            element: <FormDropDown formik={formik} name="customer_type" options={customerType} placeholder="Type" />
        },
        {
            label: "Group",
            fieldName: "customer_group",
            filterCondition: ["C.customer_group", "="],
            element: <FormDropDown formik={formik} method={CUSTOMER.GET_CUSTOMER_GROUP_LIST} name="customer_group"
                placeholder="Group" />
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
                    swrKeyPrefix: "customer-list",
                    setRequestData
                }} isLoading={loading} columns={columns} data={data} />
        </>
    )
}

const customerType: Array<any> = [
    { label: "Company", value: "Company" },
    { label: "Individual", value: "Individual" },
    { label: "Proprietorship", value: "Proprietorship" },
    { label: "Partnership", value: "Partnership" }
]

export default CustomerListDataTable
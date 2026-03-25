import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { useNavigate } from "react-router-dom";
import { ColumnDef } from "@tanstack/react-table";
import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import { useFrappeGetCall } from "frappe-react-hooks";
import { MODE_OF_PAYMENT } from "@/consts/methods.consts";
import { get } from "lodash";
import useIsLoading from "@/components/hooks/useIsLoading.ts";
import { useRequestData } from "@/components/hooks/useRequestData.tsx";
import { useFormik } from "formik";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters.tsx";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import { modeofPaymentStatusColorSchema, modeofPaymentStatusMapper } from "@/consts/schema.consts";
import { MODE_OF_PAYMENT_TAGS } from "@/consts/tag.consts";

const initialArgs = {
    limit: 15,
    orderBy: {
        field: 'creation',
        order: 'desc',
    }
}

const ModeOfPaymentListDataTable = () => {
    const { sortHandler, linkHandler, badgeHandler } = useCustomTable()
    const { payload, setRequestData } = useRequestData();
    const navigate = useNavigate();

    const {
        data: _data,
        isLoading,
        isValidating
    } = useFrappeGetCall<any>(MODE_OF_PAYMENT.GET_LIST, { filters: payload.args }, payload.swrKey)

    const data = get(_data, 'message', [])

    const loading: boolean = useIsLoading(isLoading, isValidating)

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Mode of Payment',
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
            accessorKey: "type",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Payment Type',
                })
            },
        },
        {
            accessorKey: "enabled",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Status',
                    align: 'end'
                })
            },
            cell(ctx) {
                return (
                    <div className="flex justify-end">
                        {badgeHandler({
                            context: ctx,
                            colorSchema: modeofPaymentStatusColorSchema,
                            mapper: modeofPaymentStatusMapper,

                        })}
                    </div>
                )
            }
        },
    ]

    const formik = useFormik({
        initialValues: {

        },
        onSubmit: () => {
        },
    })

    const tableFilters: CustomTableFilterType[] = [
        {
            label: "Mode of Payment",
            fieldName: "name",
            filterCondition: ["MP.name", "like"],
            element: <FormInput placeholder="Mode of Payment" formik={formik} name="name" />
        },
        {
            label: "Payment Type",
            fieldName: "type",
            filterCondition: ["MP.type", "="],
            element: <FormDropDown formik={formik} name="type" options={paymentType} placeholder="Payment Type" />
        },
        {
            label: "Status",
            fieldName: "enabled",
            filterCondition: ["MP.enabled", "="],
            element: <FormDropDown formik={formik} name="enabled" options={statusOptions} placeholder="Status" />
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
                    swrKeyPrefix: MODE_OF_PAYMENT_TAGS.GET_LIST,
                    setRequestData
                }} isLoading={loading} columns={columns} data={data} />
        </>
    )
}

const paymentType: Array<any> = [
    { label: "Cash", value: "Cash" },
    { label: "Bank", value: "Bank" },
    { label: "General", value: "General" },
    { label: "Phone", value: "Phone" }
]

const statusOptions: Array<any> = [
    { label: "Enabled", value: 1 },
    { label: "Disabled", value: 0 }
]

export default ModeOfPaymentListDataTable
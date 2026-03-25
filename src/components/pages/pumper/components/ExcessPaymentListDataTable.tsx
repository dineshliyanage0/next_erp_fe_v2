import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import FormDatePicker from "@/components/common/form-components/FormDatePicker";
import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { useRequestData } from "@/components/hooks/useRequestData";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters";
import { EXCESS_PAYMENT } from "@/consts/methods.consts.ts";
import { docStatusColorSchema, docStatusFilterList, docStatusMapper } from "@/consts/schema.consts";
import { EXCESS_PAYMENT_TAGS } from "@/consts/tag.consts";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { useFrappeGetCall } from "frappe-react-hooks";
import _ from "lodash";
import { useNavigate, useParams } from "react-router-dom";


const initialArgs = {
    limit: 1000000,
    orderBy: {
        field: 'EP.creation',
        order: 'desc',
    },
}

const ExcessPaymentListDataTable = () => {
    const navigate = useNavigate()
    const { id } = useParams()
    const { payload, setRequestData } = useRequestData();
    const { sortHandler, linkHandler, moneyHandler, badgeHandler } = useCustomTable()
    const swrKey = EXCESS_PAYMENT_TAGS.LIST + id

    // const { data, isLoading } = useFrappeGetCall(EXCESS_PAYMENT.GET_LIST_WISE_PUMPER, { pumper: id }, swrKey)
    const { data, isLoading, isValidating }: any = useFrappeGetCall(EXCESS_PAYMENT.GET_LIST_WISE_PUMPER,
        { filters: { ...payload.args }, pumper: id }, payload.swrKey);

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
                    onClick: () => navigate(`/app/excess-payment/${ctx.row.getValue("name")}`)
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

        },
        onSubmit: () => {
        },
    })

    const tableFilters: CustomTableFilterType[] = [
        {
            label: "ID",
            fieldName: "name",
            filterCondition: ["EP.name", "like"],
            element: <FormInput placeholder="ID" formik={formik} name="name" />
        },
        {
            label: "Posting Date",
            fieldName: "posting_date",
            filterCondition: ["EP.posting_date", "="],
            element: <FormDatePicker placeHolder="Posting Date" formik={formik} name="posting_date" />
        },
        {
            label: "Doc Status",
            fieldName: "docstatus",
            filterCondition: ["EP.docstatus", "="],
            element: <FormDropDown placeholder="Doc Status" formik={formik} name="docstatus"
                options={docStatusFilterList} />
        },
    ]

    return (
        <>
            <CustomTable
                pagination={false}
                filterConfig={{
                    initialArgs,
                    filterFormik: formik,
                    filters: tableFilters,
                    swrKeyPrefix: swrKey,
                    setRequestData
                }}

                isLoading={isLoading} columns={columns} data={_.get(data, "message", [])} />
        </>
    )
}

export default ExcessPaymentListDataTable
import { CustomTable } from '@/components/common/custom-table/CustomTable';
import FormDropDown from '@/components/common/form-components/FormDropDown';
import { useCustomTable } from '@/components/hooks/useCustomTable';
import useIsLoading from '@/components/hooks/useIsLoading';
import { useRequestData } from '@/components/hooks/useRequestData';
import { CustomTableFilterType } from '@/components/hooks/useTableFilters';
import { PAYMENT_ENTRY, SHIFT } from '@/consts/methods.consts';
import { ColumnDef } from '@tanstack/react-table';
import { useFormik } from 'formik';
import { useFrappeGetCall } from 'frappe-react-hooks';
import { get } from 'lodash';
import { useNavigate } from 'react-router-dom';
import { SHIFT_TAG } from '@/consts/tag.consts';
import { useSwrKey } from '@/components/hooks/useSwrKey';
import { docStatusColorSchema, docStatusMapper } from '@/consts/schema.consts';
import FormInput from '@/components/common/form-components/FormInput';

const initialArgs = {
    limit: 1000000,
    orderBy: {
        field: 'TPE.creation',
        order: 'desc',
    }
}

const ShiftRelatedPaymentsDataTable = ({ id }: any) => {

    const { payload, setRequestData } = useRequestData();
    const { sortHandler, moneyHandler, badgeHandler, linkHandler } = useCustomTable()
    const navigate = useNavigate()

    const { data: response, isLoading, isValidating } = useFrappeGetCall(SHIFT.GET_SHIFT_RELATED_PAYMENT_LIST,
        { id, filters: payload.args },
        payload.swrKey)

    const data = get(response, 'message', [])

    const loading: boolean = useIsLoading(isLoading, isValidating)

    const formik = useFormik({
        initialValues: {
            item_group: null,
        },
        onSubmit: () => {
        },
    })

    const tableFilters: CustomTableFilterType[] = [
        {
            label: "ID",
            fieldName: "name",
            filterCondition: ["TPE.name", "like"],
            element: <FormInput placeholder="ID" formik={formik} name="name" />
        },
        {
            label: "Mode of Payment",
            fieldName: "mode_of_payment",
            filterCondition: ["TPE.mode_of_payment", "="],
            element: <FormDropDown method={PAYMENT_ENTRY.GET_MODE_OF_PAYMENT} placeholder="Mode of Payment"
                formik={formik} name="mode_of_payment" />
        },
        {
            label: "Payment Type",
            fieldName: "payment_type",
            filterCondition: ["TPE.payment_type", "="],
            element: <FormDropDown options={paymentTypeFilterList} placeholder="Payment Type" formik={formik}
                name="payment_type" />
        },
        {
            label: "From Date",
            fieldName: "from_date",
            filterCondition: ["TPE.posting_date", ">="],
            element: <FormInput type="date" formik={formik} name="from_date" />
        },
        {
            label: "To Date",
            fieldName: "to_date",
            filterCondition: ["TPE.posting_date", "<="],
            element: <FormInput type="date" formik={formik} name="to_date" />
        },
    ]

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
                        navigate(`/app/payment-entry/${ctx.getValue()}`)
                    }
                })
            }
        },
        {
            accessorKey: "party",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Party',
                })
            },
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
                    colorSchema: docStatusColorSchema,
                    mapper: docStatusMapper
                })
            },
        },
        {
            accessorKey: "payment_type",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Payment Type',
                })
            },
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
            accessorKey: "mode_of_payment",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Mode of Payment',
                })
            }
        },
        {
            accessorKey: "paid_amount",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Paid Amount',
                    align: "end"
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'paid_amount',
                    align: "end"
                })
            }
        }
    ]

    return (
        <>
            <CustomTable
                pagination={false}
                filterConfig={{
                    initialArgs,
                    filterFormik: formik,
                    filters: tableFilters,
                    minFilterCount: 3,
                    swrKeyPrefix: useSwrKey(SHIFT_TAG.SHIFT_RELATED_PAYMENT_LIST, id) || "",
                    setRequestData
                }} isLoading={loading} columns={columns} data={data} />
        </>
    )
}

export default ShiftRelatedPaymentsDataTable


const paymentTypeFilterList = [
    { label: "Receive", value: "Receive" },
    { label: "Pay", value: "Pay" },
    { label: "Internal Transfer", value: "Internal Transfer" }
]
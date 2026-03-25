import { CustomTable } from "@/components/common/custom-table/CustomTable";
import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import PageHeader from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import { useCustomTable } from "@/components/hooks/useCustomTable";
import { useRequestData } from "@/components/hooks/useRequestData";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters";
import { CHEQUE_PAYMENTS, CUSTOMER } from "@/consts/methods.consts";
import { CHEQUE_PAYMENTS_TAGS } from "@/consts/tag.consts";
import { stringIsEmpty } from "@/utils/utils";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { useFrappeGetCall } from "frappe-react-hooks";
import { get } from "lodash";
import { useNavigate } from "react-router-dom";
import { CHEQUE_STATUS } from "./ChequePaymentViewPage";

const initialArgs = {
    limit: 15,
    orderBy: {
        field: 'T0.creation',
        order: 'desc',
    }
}

const ChequePaymentListPage = () => {
    const navigate = useNavigate();

    const { sortHandler, linkHandler, cellHandler, badgeHandler } = useCustomTable()
    const { payload, setRequestData } = useRequestData();

    const {
        data: _data,
        isLoading,
        isValidating
    } = useFrappeGetCall<any>(CHEQUE_PAYMENTS.GET_LIST, { filters: payload.args }, payload.swrKey)
    const data = get(_data, 'message', [])

    const loading: boolean = isLoading || isValidating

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
            accessorKey: "posting_date",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Posting Date',
                })
            },
        },
        {
            accessorKey: "payment_entry",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Payment Entry',
                })
            },
            cell(ctx) {
                if (ctx.getValue()) return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(`/app/payment-entry/${ctx.getValue()}`)
                    },
                })

                return (
                    <p>N/A</p>
                )
            }
        },
        {
            accessorKey: "status",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Status',
                    align: "start"
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    colorSchema: CHEQU_STATUS_COLOUR_MAPPER,
                })
            }
        },
        {
            accessorKey: "party",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Party',
                    align: 'end'
                })
            },
            cell(ctx) {
                const value = stringIsEmpty(get(ctx.row.original, 'party'))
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
            label: "ID",
            fieldName: "name",
            filterCondition: ["T0.name", "like"],
            element: <FormInput placeholder="ID" formik={formik} name="name" />
        },
        {
            label: "Party Type",
            fieldName: "party_type",
            filterCondition: ["T0.party_type", "like"],
            element: <FormInput formik={formik} name="party_type" placeholder="Type" />
        },
        {
            label: "Party",
            fieldName: "party",
            filterCondition: ["T0.party", "like"],
            element: <FormInput formik={formik} name="party"
                placeholder="Party" />
        },
        {
            label: "Reference No",
            fieldName: "reference_no",
            filterCondition: ["T0.reference_no", "like"],
            element: <FormInput formik={formik} name="reference_no"
                placeholder="Reference No" />
        },
        {
            label: "Status",
            fieldName: "status",
            filterCondition: ["T0.status", "="],
            element: <FormDropDown formik={formik} name="status"
                placeholder="Status" options={CHEQUE_STATUS} />
        },
    ]



    return (
        <>
            <PageHeader title="Cheque Payments" subtitle="Accounting" />

            <Panel>
                <CustomTable
                    containerClassName="overflow-y-auto max-h-[calc(100vh-255px)]"
                    virtualized
                    filterConfig={{
                        initialArgs,
                        filterFormik: formik,
                        filters: tableFilters,
                        swrKeyPrefix: CHEQUE_PAYMENTS_TAGS.LIST,
                        setRequestData
                    }} isLoading={loading} columns={columns} data={data} />
            </Panel>
        </>
    )
}

export default ChequePaymentListPage

const CHEQU_STATUS_COLOUR_MAPPER: any = {
    Pending: "yellow",
    Deposited: "green",
    Canceled: "red",
    Returned: "orange"
}
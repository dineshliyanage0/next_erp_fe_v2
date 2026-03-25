import { CustomTable } from "@/components/common/custom-table/CustomTable";
import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader";
import { Panel } from "@/components/common/panel/Panel";
import { useCustomTable } from "@/components/hooks/useCustomTable";
import { useRequestData } from "@/components/hooks/useRequestData";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters";
import { Progress } from "@/components/ui/progress";
import { DELIVERY_NOTE } from "@/consts/methods.consts";
import { docStatusColorSchema, docStatusColorSchemaV2, docStatusFilterList, docStatusMapper, invoiceStatusFilterList } from "@/consts/schema.consts";
import { DELIVERY_NOTE_TAGS, SALES_INVOICE_TAG } from "@/consts/tag.consts";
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
    },
}


const DeliveryNoteListPage = () => {
    const navigate = useNavigate();
    const { sortHandler, badgeHandler, linkHandler, moneyHandler } = useCustomTable()
    const { payload, setRequestData } = useRequestData();
    const { data, isLoading, isValidating }: any = useFrappeGetCall(DELIVERY_NOTE.LIST,
        { filters: payload.args }, payload.swrKey);

    const loading: boolean = isLoading || isValidating
    const tableData = get(data, "message", [])

    const pageActions: PageHeaderActions = [
        {
            text: "Add Delivery Note",
            onClick: () => { navigate('/app/delivery-note/new') },
            buttonVariant: "default"
        }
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
                        navigate(`${ctx.getValue()}`)
                    }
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
            accessorKey: "customer_name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Customer'
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(`/app/customer/${ctx.getValue()}`)
                    }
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
                    colorSchema: docStatusColorSchema,
                    mapper: docStatusMapper,

                })
            }
        },
        {
            accessorKey: "status",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Status'
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    colorSchema: docStatusColorSchemaV2,
                })
            }
        },
        {
            accessorKey: "per_billed",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Percent - % Amount Billed',
                    align: 'start'
                })
            },
            cell(ctx) {
                return (
                    <div className="flex items-center gap-3">
                        <Progress className="w-[100px]" value={ctx.row.getValue("per_billed")} />
                        <p>
                            {Math.round(ctx.row.getValue("per_billed"))}
                            %
                        </p>
                    </div>
                )
            }
        },
        {
            accessorKey: "custom_customer_reference",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Customer Ref'
                })
            }
        },
        {
            accessorKey: "rounded_total",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Grand Total',
                    align: 'end'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'rounded_total',
                    align: 'end'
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
        {
            label: "Customer",
            fieldName: "customer",
            filterCondition: ["customer", "like"],
            element: <FormInput placeholder="Customer" formik={formik} name="customer" />
        },
        {
            label: "From Date",
            fieldName: "from_date",
            filterCondition: ["TSI.posting_date", ">="],
            element: <FormInput type="date" formik={formik} name="from_date" />
        },
        {
            label: "To Date",
            fieldName: "to_date",
            filterCondition: ["TSI.posting_date", "<="],
            element: <FormInput type="date" formik={formik} name="to_date" />
        },
        {
            label: "Doc Status",
            fieldName: "docstatus",
            filterCondition: ["docstatus", "="],
            element: <FormDropDown placeholder="Doc Status" formik={formik} name="docstatus"
                options={docStatusFilterList} />
        },
        {
            label: "Status",
            fieldName: "status",
            filterCondition: ["TSI.status", "="],
            element: <FormDropDown placeholder="Status" formik={formik} name="status" options={invoiceStatusFilterList} />
        },
        {
            label: "Customer Ref",
            fieldName: "customer_ref",
            filterCondition: ["custom_customer_reference", "like"],
            element: <FormInput placeholder="Customer Ref" formik={formik} name="customer_ref" />
        },
    ]


    return (
        <>
            <PageHeader title="Delivery Note" subtitle="Accounting" actions={pageActions} />

            <Panel>
                <>
                    <CustomTable
                        containerClassName="overflow-y-auto max-h-[calc(100vh-255px)]"
                        virtualized
                        filterConfig={{
                            initialArgs,
                            filterFormik: formik,
                            filters: tableFilters,
                            swrKeyPrefix: DELIVERY_NOTE_TAGS.LIST,
                            setRequestData
                        }} isLoading={loading} columns={columns} data={tableData} />
                </>
            </Panel>
        </>
    )
}

export default DeliveryNoteListPage;
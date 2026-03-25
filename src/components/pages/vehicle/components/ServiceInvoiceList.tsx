import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { useNavigate, useParams } from "react-router-dom";
import { ColumnDef } from "@tanstack/react-table";
import { COMPANY_TAGS, VEHICLE_TAGS } from "@/consts/tag.consts";
import { useRequestData } from "@/components/hooks/useRequestData.tsx";
import { useFormik } from "formik";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters.tsx";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import FormDatePicker from "@/components/common/form-components/FormDatePicker.tsx";
import { docStatusColorSchema, docStatusColorSchemaV2, docStatusFilterList, docStatusMapper } from "@/consts/schema.consts.ts";
import { Panel } from "@/components/common/panel/Panel.tsx";
import { useFrappeGetCall } from "frappe-react-hooks";
import { COMMON, COMPANY, VEHICLE } from "@/consts/methods.consts.ts";
import _, { get } from "lodash";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import { COMPANY_SCOPE } from "@/utils/utils";

const initialArgs = {
    limit: 1000000,
    filters: [],
    orderBy: {
        field: 'creation',
        order: 'desc',
    },
    asDict: true,
}

const ServiceInvoiceList = () => {
    const { id } = useParams()
    const swrKey = VEHICLE_TAGS.SERVICE_INVOICE + id
    const { sortHandler, badgeHandler, linkHandler, moneyHandler } = useCustomTable()
    const { payload, setRequestData } = useRequestData();
    const navigate = useNavigate();

    const { data: companySettings } = useFrappeGetCall(COMPANY.GET_SETTINGS, {}, COMPANY_TAGS.GET_SETTINGS)
    const isSSMS = get(companySettings, "message.company_scope") == COMPANY_SCOPE.SSMS

    const { data, isLoading } = useFrappeGetCall(VEHICLE.GET_SERVICE_INVOICE, {
        filters: payload.args,
        vehicle: id
    }, payload.swrKey)

    const tableData = _.get(data, "message", [])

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
                        if (isSSMS) {
                            navigate(`/app/service-invoice/${ctx.row.getValue("name")}`)
                        } else {
                            navigate(`/app/invoice/${ctx.row.getValue("name")}`)
                        }
                    }
                })
            }
        },
        {
            accessorKey: "customer",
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
            accessorKey: "posting_date",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Posting Date'
                })
            }
        },
        {
            accessorKey: "customer_reference",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Customer Ref',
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
            element: <FormSearchableDropdown
                swrKey="vehical-invoice-list-customer"
                swrConfig={{ revalidateIfStale: true }}
                method={COMMON.SEARCH} methodBody={{
                    "doctype": "Customer",
                    "filter": { is_disabled: 0 },
                    "page_length": 10

                }}
                placeholder="Customer"
                formik={formik} name="customer" />
        },
        {
            label: "Customer Ref",
            fieldName: "custom_customer_reference",
            filterCondition: ["custom_customer_reference", "like"],
            element: <FormInput placeholder="Customer Ref" formik={formik} name="custom_customer_reference" />
        },
        {
            label: "Posting Date",
            fieldName: "posting_date",
            filterCondition: ["posting_date", "="],
            element: <FormDatePicker placeHolder="Date" formik={formik} name="posting_date" />
        },
        {
            label: "Doc Status",
            fieldName: "docstatus",
            filterCondition: ["docstatus", "="],
            element: <FormDropDown placeholder="Doc Status" formik={formik} name="docstatus"
                options={docStatusFilterList} />
        },
    ]

    return (
        <>
            <Panel title="Service Invoice">
                <CustomTable
                    pagination={false}
                    filterConfig={{
                        initialArgs,
                        filterFormik: formik,
                        filters: tableFilters,
                        swrKeyPrefix: swrKey,
                        setRequestData
                    }} isLoading={isLoading} columns={columns} data={tableData} />
            </Panel>
        </>
    )
}


export default ServiceInvoiceList


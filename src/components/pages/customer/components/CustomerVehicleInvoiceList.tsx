import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { useNavigate } from "react-router-dom";
import { ColumnDef } from "@tanstack/react-table";
import { COMPANY_TAGS, CUSTOMER_TAGS } from "@/consts/tag.consts";
import { docStatusColorSchema, docStatusColorSchemaV2, docStatusMapper } from "@/consts/schema.consts.ts";
import { Panel } from "@/components/common/panel/Panel.tsx";
import { useFrappeGetCall } from "frappe-react-hooks";
import { COMPANY, CUSTOMER } from "@/consts/methods.consts.ts";
import _, { get } from "lodash";
import { COMPANY_SCOPE } from "@/utils/utils";
import { useSwrKey } from "@/components/hooks/useSwrKey";

const CustomerVehicleInvoiceList = ({ customer, vehicle }: any) => {

    const swrKey = useSwrKey(CUSTOMER_TAGS.VEHICLE_INVOICE_LIST, vehicle, customer)
    const { sortHandler, badgeHandler, linkHandler, moneyHandler } = useCustomTable()

    const navigate = useNavigate();
    const { data: companySettings } = useFrappeGetCall(COMPANY.GET_SETTINGS, {}, COMPANY_TAGS.GET_SETTINGS)
    const isSSMS = get(companySettings, "message.company_scope") == COMPANY_SCOPE.SSMS

    const { data, isLoading } = useFrappeGetCall(CUSTOMER.GET_CUSTOMER_VEHICLE_INVOICES, {
        customer: customer,
        vehicle: vehicle
    }, swrKey)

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
            accessorKey: "custom_vehicle",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Vehicle'
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(`/app/vehicle/${ctx.getValue()}`)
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

    return (
        <>
            <Panel title="Customer Vehicle Invoices">
                <CustomTable
                    isLoading={isLoading}
                    columns={columns}
                    data={tableData}
                    showColumnFilters={false}
                    searchable={false}
                />
            </Panel>
        </>
    )
}

export default CustomerVehicleInvoiceList


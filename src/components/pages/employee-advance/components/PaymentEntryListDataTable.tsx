import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import useIsLoading from "@/components/hooks/useIsLoading.ts";
import { EMPLOYEE_ADVANCE } from "@/consts/methods.consts.ts";
import { docStatusColorSchema, docStatusMapper } from "@/consts/schema.consts.ts";
import { EMPLOYEE_ADVANCE_TAGS } from "@/consts/tag.consts";
import { ColumnDef } from "@tanstack/react-table";
import { useFrappeGetCall } from "frappe-react-hooks";
import { get } from "lodash";
import { useNavigate, useParams } from "react-router-dom";


const PaymentEntryListDataTable = () => {
    const navigate = useNavigate();
    const { sortHandler, linkHandler, moneyHandler, badgeHandler } = useCustomTable()

    const { id } = useParams()
    const swrKey = `${EMPLOYEE_ADVANCE_TAGS.VIEW}-${EMPLOYEE_ADVANCE_TAGS.PAYMENTS}-${id}`

    const { data, isLoading, isValidating } = useFrappeGetCall(
        EMPLOYEE_ADVANCE.GET_PAYMENT_ENTRY_LIST, { id }, swrKey
    );

    const loading: boolean = useIsLoading(isLoading, isValidating)
    const tableData = get(data, "message", [])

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
            accessorKey: "paid_to",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Account Paid To',
                })
            }
        },
        {
            accessorKey: "source_exchange_rate",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Exchange Rate',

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
                isLoading={loading}
                columns={columns}
                data={tableData} />
        </>
    )
}

export default PaymentEntryListDataTable

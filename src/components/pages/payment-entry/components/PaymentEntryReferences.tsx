import { CustomTable } from '@/components/common/custom-table/CustomTable';
import { useCustomTable } from '@/components/hooks/useCustomTable';
import useIsLoading from '@/components/hooks/useIsLoading';
import { PAYMENT_ENTRY } from '@/consts/methods.consts';
import { docStatusColorSchemaV2 } from '@/consts/schema.consts';
import { ColumnDef } from '@tanstack/react-table';
import { useFrappeGetCall } from 'frappe-react-hooks';
import _ from 'lodash';
import { useNavigate } from 'react-router-dom';

const PaymentEntryReferences = ({ id }: any) => {
    const navigate = useNavigate()
    const { sortHandler, moneyHandler, linkHandler, badgeHandler } = useCustomTable()

    const { data, isLoading, isValidating } = useFrappeGetCall(PAYMENT_ENTRY.GET_PAYEMENT_ENTRY_REFERENCES, { id: id })
    const loading: boolean = useIsLoading(isLoading, isValidating)

    const paymentReferenceData = _.get(data, "message", []) || []

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "reference_doctype",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Type'
                })
            },
        },
        {
            accessorKey: "reference_name",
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
                        navigate(`/app/invoice/${ctx.getValue()}`)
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
            accessorKey: "total_amount",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: 'end',
                    text: 'Grand Total (LKR)'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'total_amount',
                    align: "end"
                })
            }
        },
        {
            accessorKey: "outstanding_amount",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: 'end',
                    text: 'Outstanding (LKR)',
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'outstanding_amount',
                    align: "end"
                })
            }
        },
        {
            accessorKey: "allocated_amount",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Allocated (LKR)',
                    align: "end"
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'allocated_amount',
                    align: "end"
                })
            }
        },
    ]

    return (
        <>
            <CustomTable
                isLoading={loading}
                searchable={false}
                disableExport
                showColumnFilters={false}
                pagination={false}
                columns={columns}
                data={paymentReferenceData}
            />
        </>
    )
}

export default PaymentEntryReferences;
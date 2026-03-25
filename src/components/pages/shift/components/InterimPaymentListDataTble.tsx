import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import useIsLoading from "@/components/hooks/useIsLoading";
import { useRequestData } from "@/components/hooks/useRequestData";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters";
import { htmlSanitizer } from "@/components/libs/libs";
import { SHIFT } from "@/consts/methods.consts";
import { yesNoColorSchema, yesNoColorSchemaV2 } from "@/consts/schema.consts";
import { SHIFT_TAG } from "@/consts/tag.consts";
import { dateFormatter } from "@/utils/utils";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { useFrappeDeleteDoc, useFrappeGetCall, useFrappePostCall } from "frappe-react-hooks";
import { get } from "lodash";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

const initialArgs = {
    limit: 1000000,
    orderBy: {
        field: 'creation',
        order: 'desc',
    },
}

const InterimPaymentListDataTable = () => {
    const { id } = useParams()
    const navigate = useNavigate()
    const { payload, setRequestData } = useRequestData();
    const { sortHandler, linkHandler, moneyHandler, actionHandler, badgeHandler } = useCustomTable()
    const { showConfirmationDialog } = useConfirmationDialog()

    const { data: _data, isLoading, isValidating } = useFrappeGetCall(SHIFT.GET_INTERIM_PAYMENT_LIST_BY_SHIFT, { shift: id, filters: payload.args }, payload.swrKey)
    const { call: deletePayment, loading } = useFrappePostCall(SHIFT.DELETE_INTERIM_PAYMENT, { invalidateKeys: [SHIFT_TAG.GET_INTERIM_PAYMENTS, SHIFT_TAG.SHIFT] })

    const data = get(_data, "message", []) || []
    const isPageLoading = useIsLoading(isLoading, isValidating, loading)

    const deleteEntry = (docName: string) => {
        showConfirmationDialog(
            {
                title: "Delete Interim Payment?",
                description: "Are you sure you want to delete this interim payment?",
                onConfirm: () => {
                    toast.promise(deletePayment({ payment_id: docName }), {
                        loading: "Saving...",
                        error: (error: Error) => {
                            const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                            return htmlSanitizer(err_msg?.message || "An error occurred");
                        },
                        success(res: any) {
                            formik.resetForm();
                            return "Interim payment record deleted successfully!";
                        }
                    });
                },
            }
        )
    }

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Payment ID'
                })
            },
        },
        {
            accessorKey: "creation",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Date & Time'
                })
            },
            cell(ctx) {
                return <div>{dateFormatter(ctx.getValue())}</div>
            }
        },
        {
            accessorKey: "pumper_name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Pumper',
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(`/app/pumpers/${ctx.row.original.pumper}`)
                    }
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
        },
        {
            accessorKey: "balance",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Balance',
                    align: 'end'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'balance',
                    align: 'end'
                })
            }
        },
        {
            accessorKey: "balanced",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Balanced',
                    align: 'end'
                })
            },
            cell(ctx) {
                return (
                    <div className="float-end">
                        {badgeHandler({
                            context: ctx,
                            accessorKey: 'balanced',
                            mapper: {
                                1: "Yes",
                                0: "No"
                            },
                            colorSchema: yesNoColorSchemaV2
                        })}
                    </div>
                )
            }
        },
        {
            accessorKey: "_",
            header(ctx) {
                return <div className="text-end">Actions</div>
            },
            cell(ctx) {
                return <div className="float-end">
                    {actionHandler([
                        {
                            text: "Delete",
                            onClick: () => {
                                deleteEntry(ctx.row.original.name)
                            }
                        }
                    ])}
                </div>
            }
        }
    ]

    const formik = useFormik({
        initialValues: {},
        onSubmit: () => {
        },
    })

    const tableFilters: CustomTableFilterType[] = [
        {
            label: "Pumper",
            fieldName: "pumper",
            filterCondition: ["pumper", "="],
            element: <FormDropDown
                name="pumper"
                formik={formik}
                method={SHIFT.GET_ASSIGNED_PUMPER_LIST}
                swrConfig={{ revalidateIfStale: true }}
                methodBody={{
                    shift: id
                }}
            />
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
                    swrKeyPrefix: `${SHIFT_TAG.GET_INTERIM_PAYMENTS}-${id}`,
                    setRequestData
                }}
                isLoading={isPageLoading}
                columns={columns}
                data={data || []} />
        </>
    )
}

export default InterimPaymentListDataTable

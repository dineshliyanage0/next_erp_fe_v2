import { CustomTable } from "@/components/common/custom-table/CustomTable";
import { Panel } from "@/components/common/panel/Panel";
import { useCustomTable } from "@/components/hooks/useCustomTable";
import useDisclosureState from "@/components/hooks/useDisclosureState";
import { ColumnDef } from "@tanstack/react-table";
import { cloneDeep, get } from "lodash";
import AddDeductionLineModal from "./AddDeductionLineModal";
import DeductionEditModal from "./DeductionEditModal";
import { useParams } from "react-router-dom";
import { SALARY_STRUCTURE_TAG } from "@/consts/tag.consts";
import { keyInvalidator, useFrappeUpdateDoc } from "frappe-react-hooks";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog";
import { frappeErrorHandler } from "@/utils/utils";
import { toast } from "sonner";

const DeductionsTable = ({ formik }: any) => {
    const { id }: any = useParams()
    const swrKey = SALARY_STRUCTURE_TAG.VIEW + id
    const isEditable = get(formik, 'values.docstatus') == 0
    const addDeductionModal = useDisclosureState()

    const tableData = get(formik, 'values.deductions', [])
    const { moneyHandler, cellHandler, actionHandler, sortHandler, badgeHandler } = useCustomTable()
    const disclosure = useDisclosureState()
    const { showConfirmationDialog } = useConfirmationDialog()

    const { updateDoc, loading: updating } = useFrappeUpdateDoc({ invalidateKeys: [swrKey, SALARY_STRUCTURE_TAG.LIST] })

    const onDeleteLineHandler = (values: any) => showConfirmationDialog({
        onConfirm: () => {
            toast.promise(updateDoc("Salary Structure", id, values), {
                loading: "Saving...",
                error: (error: any) => {
                    return frappeErrorHandler(error)
                },
                success(_response) {
                    keyInvalidator([SALARY_STRUCTURE_TAG.LIST, swrKey])
                    disclosure.onClose()
                    return 'Salary structure has been updated';
                },
            })
        },
        description: <p>Are you sure, You want to delete this line</p>
    })

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "salary_component",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Component',
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    align: 'start',
                    accessorKey: 'salary_component'
                })
            }
        },
        {
            accessorKey: "do_not_include_in_total",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: 'start',
                    text: 'Include in Total',
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    mapper: {
                        1: "No",
                        0: "Yes"

                    },
                    colorSchema: {
                        1: "red",
                        0: "green"
                    },
                    accessorKey: 'do_not_include_in_total'
                })
            },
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
                    align: 'end',
                    accessorKey: 'amount'
                })
            },
        },
        ...isEditable ? [{
            accessorKey: "_",
            header(ctx: any) {
                return sortHandler({
                    context: ctx,
                    text: 'Actions',
                    align: 'end'
                })
            },
            cell(ctx: any) {
                return (
                    <div className="float-end">
                        {actionHandler([
                            {
                                text: "Edit",
                                className: "text-red-500",
                                onClick: () => {
                                    const selectedRow = ctx.row.original
                                    const index = ctx.row.index
                                    disclosure.onOpen({
                                        selectedRow,
                                        index
                                    })

                                }
                            },
                            {
                                text: "Delete",
                                className: "text-red-500",
                                onClick: () => {
                                    let items = cloneDeep(tableData)
                                    const index = ctx.row.index
                                    items.splice(index, 1);
                                    onDeleteLineHandler({ deductions: items })
                                }
                            }
                        ])}
                    </div>
                )
            },
        }] : []
    ]

    const panelAction: any = [
        {
            text: 'Add Deduction',
            onClick: () => { addDeductionModal.onOpen({ currentValues: tableData }) },
            isDisabled: !isEditable
        }
    ]

    return (
        <>
            <Panel title="Deductions" actions={panelAction}>
                <CustomTable disableExport searchable={false} pagination={false} showColumnFilters={false}
                    columns={columns}
                    data={tableData} />
                <AddDeductionLineModal disclosure={addDeductionModal} />
                <DeductionEditModal disclosure={disclosure} tableData={tableData} />
            </Panel>
        </>
    )
}

export default DeductionsTable
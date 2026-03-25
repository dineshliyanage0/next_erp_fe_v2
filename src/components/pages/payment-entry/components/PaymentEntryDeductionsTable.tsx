import { CustomTable } from "@/components/common/custom-table/CustomTable";
import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import FormTextArea from "@/components/common/form-components/FormTextArea";
import Modal from "@/components/common/modal/Modal";
import { Panel } from "@/components/common/panel/Panel";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog";
import { useCustomTable } from "@/components/hooks/useCustomTable";
import { PAYMENT_ENTRY } from "@/consts/methods.consts";
import { frappeErrorHandlerV2 } from "@/utils/utils";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { keyInvalidator, useFrappeUpdateDoc } from "frappe-react-hooks";
import { useState } from "react";
import { toast } from "sonner";
import * as Yup from "yup";

const PaymentEntryDeductionsTable = ({ editable, loading, deductions = [], id }: any) => {
    const { sortHandler, moneyHandler, cellHandler, actionHandler } = useCustomTable()
    const [isOpen, setIsOpen] = useState(false)
    const { showConfirmationDialog } = useConfirmationDialog();
    const { updateDoc, loading: updating } = useFrappeUpdateDoc()

    const updateLine = (items: any) => {
        showConfirmationDialog({
            title: "Remove Deduction",
            description: "Are you sure you want to remove this deduction line?",
            onConfirm: () => {
                toast.promise(updateDoc('Payment Entry', id, { "deductions": items }), {
                    loading: 'updating...',
                    error: (error: any) => {
                        return frappeErrorHandlerV2(error)
                    },
                    success() {
                        keyInvalidator(['payment'])
                        setIsOpen(false)
                        return "Payment entry has been updated successfully.";
                    },
                });
            }
        })

    }

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "account",
            header(ctx) {
                return sortHandler({
                    align: "start",
                    context: ctx,
                    text: 'Account',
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
                    accessorKey: 'amount',
                    align: "end"
                })
            }
        },
        {
            accessorKey: "description",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Description',
                    align: "end"
                })
            },
            cell(ctx) {
                const value = ctx.getValue()
                if (value) {
                    return cellHandler({
                        context: ctx,
                        accessorKey: 'description',
                        align: "end"
                    })
                }

                return (
                    <div className="flex justify-end">
                        N/A
                    </div>
                )

            }
        },

    ]

    // const panelActions: Array<PanelActionType> = [
    //     {
    //         text: "Add Deduction",
    //         isDisabled: loading || !editable,
    //         onClick: () => {
    //             setIsOpen(true)
    //         }
    //     }
    // ]

    return (
        <>
            <EditDeductionsModal isOpen={isOpen} setIsOpen={setIsOpen} id={id} deductions={deductions} />
            <Panel actions={[]} disabled={loading} title="Deductions">
                <CustomTable disableExport pagination={false} isLoading={loading}
                    showColumnFilters={false} searchable={false}
                    columns={columns} data={deductions} />
            </Panel>
        </>
    )
}

export default PaymentEntryDeductionsTable

const EditDeductionsModal = ({ isOpen, setIsOpen, id, deductions }: any) => {

    const { updateDoc, loading: updating } = useFrappeUpdateDoc()

    const formik = useFormik({
        initialValues: {} as any,
        validationSchema: Yup.object({
            account: Yup.string().required("Item is required"),
            amount: Yup.number().min(0.01).required("amount is required").typeError('only numbers are allowed'),
        }),
        onSubmit: async (values) => {
            toast.promise(updateDoc('Payment Entry', id, { "deductions": [...deductions, values] }), {
                loading: 'updating...',
                error: (error: any) => {
                    return frappeErrorHandlerV2(error)
                },
                success() {
                    keyInvalidator(['payment'])
                    setIsOpen(false)
                    return "Payment entry has been updated successfully.";
                },
            });

            formik.resetForm()

        }
    });

    return (
        <Modal className="w-[700px]" modalDialogTrigger={false} label={"Modal loading state"}
            isOpen={isOpen}
            onOpen={setIsOpen}
            title={"Add New Deduction"}
            disablePrimaryButton={updating}
            primaryAction={() => formik.submitForm()}>

            <div className="grid grid-cols-2 gap-3">
                <FormDropDown
                    isRequired
                    label="Account"
                    name="account"
                    formik={formik}
                    method={PAYMENT_ENTRY.GET_ACCOUNTS_FOR_PAYMENT_DEDUCTIONS}
                    swrConfig={{ revalidateIfStale: true }}
                />
                <FormInput type="number" min={0} label="Amount" formik={formik} name="amount" isRequired />
                <FormTextArea label="Description" formik={formik} name="description" />
            </div>
        </Modal>
    )
}
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import TupleCard from "@/components/common/tuple-card/TupleCard.tsx";
import TupleCardLine, { EditableTupleCardLineDropdownProps, EditableTupleCardLineTextProps } from "@/components/common/tuple-card/TupleCardLine.tsx";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog";
import { useFormikX } from "@/components/hooks/useFormikX";
import { useObjChange } from "@/components/hooks/useObjChange";
import ItemListDataTable from "@/components/pages/stock-reconciliation/components/ItemListDataTable.tsx";
import { STOCK_RECONCILIATION } from "@/consts/methods.consts";
import { docStatusColorSchema, docStatusMapper } from "@/consts/schema.consts";
import { STOCK_RECONCILIATION_TAG, WAREHOUSE_TAG } from "@/consts/tag.consts";
import { currencyFormatter, customeJsonParser, dateFormatter, frappeErrorHandler, timeFormatter } from "@/utils/utils";
import { keyInvalidator, useFrappeDeleteDoc, useFrappeGetDoc, useFrappePostCall, useFrappeUpdateDoc } from "frappe-react-hooks";
import { get, isEmpty } from "lodash";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";
import ViewAddItemModal from "./components/ViewAddItemModal";

const ViewStockReconciliationPage = () => {
    const { id }: any = useParams()
    const swrKey = 'StockReconciliation' + id

    const [openAddItemModal, setOpenAddItemModal] = useState(false)

    const { showConfirmationDialog } = useConfirmationDialog();
    const navigate = useNavigate();
    const { deleteDoc, loading: deleting } = useFrappeDeleteDoc({ invalidateKeys: [STOCK_RECONCILIATION_TAG.LIST] })
    const {
        updateDoc,
        loading: updating
    } = useFrappeUpdateDoc({ invalidateKeys: [STOCK_RECONCILIATION_TAG.LIST, swrKey] })

    const { call } = useFrappePostCall(STOCK_RECONCILIATION.GET_DIFFERENCE_ACCOUNT)

    const { data, isLoading }: any = useFrappeGetDoc(
        'Stock Reconciliation',
        id,
        swrKey
    )
    const showLoading = deleting || updating || isLoading

    const isEditable = get(data, 'docstatus') == 0 ? true : false

    const formikX = useFormikX({
        initialValues: {},
        validationSchema: Yup.object({}),
        onSubmit(values) {
            const modifiedValues: any = {
                ...values,
            }

            if (get(values, 'is_editable') === 1) {
                modifiedValues["set_posting_time"] = 1
            }

            if (get(values, 'is_editable') === 0) {
                modifiedValues["set_posting_time"] = 0
            }

            toast.promise(updateDoc('Stock Reconciliation', id ?? '', modifiedValues), {
                loading: "Saving...",
                error: (error: Error) => {
                    return frappeErrorHandler(error)
                },
                success(_res: any) {
                    return "Stock Reconciliation has been saved successfully.";
                }
            });
        }
    })

    const formik = formikX.formik;

    const { isChanged, setInitialObj } = useObjChange(formik.values)

    useEffect(() => {
        if (!isEmpty(data)) {
            let updatedData = { ...data }

            if (get(data, 'set_posting_time')) {
                updatedData.is_editable = 1
            }
            else {
                updatedData.is_editable = 0
            }

            formik.setValues(updatedData)
            setInitialObj(updatedData)
        }
    }, [JSON.stringify(data)])

    const selectedPurpose = get(formik.values, 'purpose')

    const isEditablePostdateAndTime = get(formik.values, 'is_editable')

    useEffect(() => {
        if (selectedPurpose) call({
            "purpose": selectedPurpose,
        }).then((response: any) => {
            const expense_account = get(response, 'message', '')
            if (expense_account) {
                formik.setFieldValue('expense_account', expense_account)
                keyInvalidator([STOCK_RECONCILIATION_TAG.DIFFERENCE_ACCOUNTS])
            }
        })
    }, [selectedPurpose])

    const editableConfigs = {
        purpose: {
            formikX,
            name: "purpose",
            type: "dropdown",
            options: purposes,
            editable: isEditable
        } as EditableTupleCardLineDropdownProps,

        expense_account: {
            formikX,
            name: "expense_account",
            type: "dropdown",
            method: STOCK_RECONCILIATION.GET_DIFFERENCE_ACCOUNTS,
            methodBody: { default_account: get(formik.values, 'expense_account') },
            swrKey: STOCK_RECONCILIATION_TAG.DIFFERENCE_ACCOUNTS,
            editable: isEditable
        } as EditableTupleCardLineDropdownProps,

        is_editable: {
            formikX,
            name: "is_editable",
            type: "dropdown",
            options: yesNoOptions,
            editable: isEditable
        } as EditableTupleCardLineDropdownProps,

        posting_date: {
            formikX,
            name: "posting_date",
            type: "input",
            inputType: "date",
            editable: isEditable && Boolean(isEditablePostdateAndTime)
        } as EditableTupleCardLineTextProps,

        posting_time: {
            formikX,
            name: "posting_time",
            type: "input",
            inputType: "time",
            editable: isEditable && Boolean(isEditablePostdateAndTime)
        } as EditableTupleCardLineTextProps,
    }

    const submitHandler = () => {
        toast.promise(updateDoc('Stock Reconciliation', id, { "docstatus": 1 }), {
            loading: 'Submitting...',
            error: (error: any) => {
                const serverMessages = get(error, '_server_messages', {})
                const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                const message = customeJsonParser(jsonParsedServerMessage[0], '')
                return message?.message || error.message || "An error occurred";
            },
            success() {
                keyInvalidator([data?.items.map((item: any) => WAREHOUSE_TAG.AVAILABLE_STOCK_LIST + item.warehouse)])
                return "Stock Reconciliation has been submitted successfully.";
            },
            finally() {
                return
            },
        });
    }

    const cancelHandler = () => {
        toast.promise(updateDoc('Stock Reconciliation', id, { "docstatus": 2 }), {
            loading: 'Canceling...',
            error: (error: any) => {
                const serverMessages = get(error, '_server_messages', {})
                const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                const message = customeJsonParser(jsonParsedServerMessage[0], '')
                return message?.message || "An error occurred";
            },
            success() {
                return "Stock Reconciliation has been cancelled successfully.";
            },
            finally() {
                return
            },
        });
    }

    const deleteHandler = () => {
        toast.promise(deleteDoc('Stock Reconciliation', id,), {
            loading: 'Deleting...',
            error: (error: any) => {
                const serverMessages = get(error, '_server_messages', {})
                const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                const message = customeJsonParser(jsonParsedServerMessage[0], '')
                return message?.message || error.message || "An error occurred";
            },
            success() {
                keyInvalidator(['StockReconciliation'])
                navigate("/app/stock-reconciliation/")
                return "Stock Reconciliation has been deleted successfully.";
            },
            finally() {
            },
        });
    }

    const getYesNoLabel = (value: any) => {
        const option = yesNoOptions.find(opt => opt.value === value);
        return option ? option.label : value;
    };

    const actionByStatus = {
        0: [
            {
                text: isChanged ? 'Save' : 'Submit',
                onClick: isChanged ? formik.submitForm : () => {
                    showConfirmationDialog({
                        title: "Submit Stock Reconciliation",
                        description: "Are you sure you want to submit this stock reconciliation?",
                        onConfirm: submitHandler
                    })
                },
                buttonVariant: "default"
            },

            {
                text: "Delete",
                onClick: () => {
                    showConfirmationDialog({
                        title: "Delete Stock Reconciliation",
                        description: "Are you sure you want to delete this stock reconciliation?",
                        onConfirm: deleteHandler
                    })
                },
                buttonVariant: "destructive"
            },
        ],
        1: [
            {
                text: "Cancel",
                onClick: () => {
                    showConfirmationDialog({
                        title: "Cancel Stock Reconciliation",
                        description: "Are you sure you want to cancel this stock reconciliation?",
                        onConfirm: cancelHandler
                    })
                },
                buttonVariant: 'destructive'
            },
        ],
        2: [
            {
                text: "Delete",
                onClick: () => {
                    showConfirmationDialog({
                        title: "Delete Stock Reconciliation",
                        description: "Are you sure you want to delete this stock reconciliation?",
                        onConfirm: deleteHandler
                    })
                },
                buttonVariant: "destructive"
            },
        ]
    }

    const pageActions: PageHeaderActions = [
        ...get(actionByStatus, get(data, 'docstatus'), []),
        // {
        //     text: "Print",
        //     onClick: () => {
        //     }
        // },
    ]

    return (
        <>
            <PageHeader
                enableBackButton
                isLoading={showLoading}
                title={get(data, 'name')}
                subtitle="Stock Reconciliation"
                actions={pageActions}
            />

            <ViewAddItemModal
                parentFormik={formik}
                isOpen={openAddItemModal}
                onOpen={setOpenAddItemModal}
            />

            <div className="grid grid-cols-2 gap-3">
                <TupleCard isLoading={showLoading} title="Reconciliation Information">
                    <TupleCardLine
                        title="Reconciliation Number"
                        value={get(data, 'name')}
                    />

                    <TupleCardLine
                        editableConfig={editableConfigs.purpose}
                        title="Purpose"
                        value={get(formik.values, 'purpose')}
                    />

                    <TupleCardLine
                        editableConfig={editableConfigs.expense_account}
                        title="Difference Account"
                        value={get(formik.values, 'expense_account')}
                    />

                    <TupleCardLine
                        title="Difference Amount"
                        value={currencyFormatter(get(data, 'difference_amount'))}
                    />

                    <TupleCardLine
                        editableConfig={editableConfigs.is_editable}
                        title="Edit Posting Date and Time"
                        value={getYesNoLabel(get(formik.values, 'is_editable'))}
                    />

                    <TupleCardLine
                        editableConfig={editableConfigs.posting_date}
                        title="Posting Date"
                        value={get(formik.values, 'posting_date')}
                    />

                    <TupleCardLine
                        editableConfig={editableConfigs.posting_time}
                        title="Posting Time"
                        value={timeFormatter(get(formik.values, 'posting_time'))}
                    />
                </TupleCard>

                <TupleCard isLoading={showLoading} title="Document Information">
                    <TupleCardLine
                        type="badge"
                        colorSchema={get(docStatusColorSchema, get(data, 'docstatus'))}
                        title="Document Status"
                        value={get(docStatusMapper, get(data, 'docstatus'))}
                    />

                    <TupleCardLine
                        title="Created On"
                        value={dateFormatter(get(data, 'creation'))}
                    />

                    <TupleCardLine
                        title="Modified On"
                        value={dateFormatter(get(data, 'modified'))}
                    />

                    <TupleCardLine
                        title="Owner"
                        value={get(data, 'owner')}
                    />

                    <TupleCardLine
                        title="Modified By"
                        value={get(data, 'modified_by')}
                    />
                </TupleCard>
            </div>

            <Panel
                title="Items"
                actions={[{ text: 'Add Item', onClick: () => setOpenAddItemModal(true), isDisabled: !isEditable }]}
            >
                <ItemListDataTable
                    parentFormik={formik}
                    isEditable={isEditable}
                    isLoading={showLoading}
                />
            </Panel>
        </>
    )
}

export default ViewStockReconciliationPage;

const purposes = [
    { "value": "Opening Stock", "label": "Opening Stock" },
    { "value": "Stock Reconciliation", "label": "Stock Reconciliation" }
]

const yesNoOptions = [
    { "value": 0, "label": "No" },
    { "value": 1, "label": "Yes" }
]


import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import TupleCard from "@/components/common/tuple-card/TupleCard.tsx";
import TupleCardLine, { EditableTupleCardLineTextProps } from "@/components/common/tuple-card/TupleCardLine.tsx";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog";
import useIsLoading from "@/components/hooks/useIsLoading.ts";
import { htmlSanitizer } from "@/components/libs/libs";
import { PAYMENT_ENTRY, SERVICE_INVOICE } from "@/consts/methods.consts.ts";
import { docStatusColorSchema, docStatusMapper } from "@/consts/schema.consts";
import { CHEQUE_PAYMENTS_TAGS, CUSTOMER_TAGS, DELIVERY_NOTE_TAGS, PAYMENT_ENTRY_TAG, PUMPER_TAGS, PURCHASE_INVOICE_TAGS, SALES_INVOICE_TAG, SALES_ORDER_TAGS, SHIFT_TAG } from "@/consts/tag.consts";
import { currencyFormatter, dateFormatter, stringIsEmpty } from "@/utils/utils";
import { useLocalStorage } from "@uidotdev/usehooks";
import axios from "axios";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { keyInvalidator, useFrappeDeleteDoc, useFrappeGetDoc, useFrappeUpdateDoc } from "frappe-react-hooks";
import { get, isEmpty, size } from "lodash";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import PaymentEntryReferences from "./components/PaymentEntryReferences";
import { Panel } from "@/components/common/panel/Panel";
import { useFormikX } from "@/components/hooks/useFormikX";
import * as Yup from "yup";
import MessageBox from "@/components/common/message-box/MessageBox";
import PaymentEntryDeductionsTable from "./components/PaymentEntryDeductionsTable";

const ViewPaymentEntryPage = () => {
    const { id } = useParams()
    const swrKey = 'paymentEntry' + id
    const navigate = useNavigate();
    const [isPrinting, setIsPrinting] = useState<boolean>(false)
    const { showConfirmationDialog } = useConfirmationDialog();
    const [storeValue] = useLocalStorage('organization_details', '')
    const url = import.meta.env.PROD ? get(storeValue, 'url', '') : import.meta.env.VITE_BASE_URL

    const { deleteDoc, loading: deleting } = useFrappeDeleteDoc({
        invalidateKeys: [
            PAYMENT_ENTRY_TAG.LIST,
            SALES_ORDER_TAGS.SALES_ORDER_VIEW,
            SALES_ORDER_TAGS.SALES_ORDER_LIST,
            SALES_INVOICE_TAG.LIST,
            swrKey,
            PURCHASE_INVOICE_TAGS.VIEW,
            PURCHASE_INVOICE_TAGS.LIST,
            SERVICE_INVOICE.LIST,
            DELIVERY_NOTE_TAGS.LIST,
            DELIVERY_NOTE_TAGS.VIEW,
            SALES_ORDER_TAGS.SALES_ORDER_VIEW,
            SALES_ORDER_TAGS.SALES_ORDER_LIST
        ]
    })
    const { updateDoc, loading: updating } = useFrappeUpdateDoc({
        invalidateKeys: [
            SALES_INVOICE_TAG.LIST,
            PAYMENT_ENTRY_TAG.LIST,
            swrKey,
            PURCHASE_INVOICE_TAGS.VIEW,
            PURCHASE_INVOICE_TAGS.LIST,
            SERVICE_INVOICE.LIST,
            DELIVERY_NOTE_TAGS.LIST,
            DELIVERY_NOTE_TAGS.VIEW,
            SALES_ORDER_TAGS.SALES_ORDER_VIEW,
            SALES_ORDER_TAGS.SALES_ORDER_LIST
        ]
    })

    const { data, isLoading }: any = useFrappeGetDoc('Payment Entry', id, swrKey)

    const showLoading = useIsLoading(deleting, updating, isLoading)

    const submitHandler = () => {
        if (id) toast.promise(updateDoc('Payment Entry', id, { "docstatus": 1 }), {
            loading: 'Submitting...',
            error: (error: any) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return htmlSanitizer(err_msg?.message || "An error occurred");
            },
            success(response) {
                const references = get(response, 'references', [])
                if (size(references) <= 0) {
                    keyInvalidator([
                        CUSTOMER_TAGS.VIEW,
                        DELIVERY_NOTE_TAGS.LIST,
                        DELIVERY_NOTE_TAGS.VIEW,
                        SALES_ORDER_TAGS.SALES_ORDER_VIEW,
                        SALES_ORDER_TAGS.SALES_ORDER_LIST,
                        SALES_INVOICE_TAG.LIST,
                        PAYMENT_ENTRY_TAG.LIST,
                    ])

                }
                if (get(references, ['0', 'reference_doctype']) == 'Sales Invoice') {
                    const refSalesInvoiceId = get(references, ['0', 'reference_name'])
                    keyInvalidator(
                        [
                            'sales-invoice-view' + refSalesInvoiceId,
                            CUSTOMER_TAGS.VIEW,
                            DELIVERY_NOTE_TAGS.LIST,
                            DELIVERY_NOTE_TAGS.VIEW,
                            SALES_ORDER_TAGS.SALES_ORDER_VIEW,
                            SALES_ORDER_TAGS.SALES_ORDER_LIST,
                            SALES_INVOICE_TAG.LIST,
                            PAYMENT_ENTRY_TAG.LIST,
                        ])
                }

                return "Payment Entry has been submitted successfully.";
            },
        });

    }

    const cancelHandler = () => {
        if (id) toast.promise(updateDoc('Payment Entry', id, { "docstatus": 2 }), {
            loading: 'Canceling...',
            error: (error: any) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return htmlSanitizer(err_msg?.message || "An error occurred");
            },
            success() {
                keyInvalidator(
                    [
                        'sales-invoice-view',
                        CUSTOMER_TAGS.VIEW,
                        SERVICE_INVOICE.LIST,
                        DELIVERY_NOTE_TAGS.LIST,
                        DELIVERY_NOTE_TAGS.VIEW,
                        SALES_ORDER_TAGS.SALES_ORDER_VIEW,
                        SALES_ORDER_TAGS.SALES_ORDER_LIST,
                        CHEQUE_PAYMENTS_TAGS.LIST,
                        CHEQUE_PAYMENTS_TAGS.VIEW
                    ])
                return "Payment Entry has been cancelled successfully.";
            },
            finally() {
                return
            },
        });

    }

    const deleteHandler = () => {
        if (id) toast.promise(deleteDoc('Payment Entry', id,), {
            loading: 'Deleting...',
            error: (error: any) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return htmlSanitizer(err_msg?.message || "An error occurred");
            },
            success() {
                keyInvalidator(['payment'])
                navigate("/app/payment-entry", { replace: true })
                return "Payment entry has been deleted successfully.";
            },
        });
    }

    const print = () => {
        setIsPrinting(true)
        toast.promise(axios.post(`${url}/api/method/${PAYMENT_ENTRY.PRINT}`, { id }, {
            responseType: "blob",
            withCredentials: true
        }), {
            loading: "Generating...",
            error: (_error: Error) => {
                console.log(_error)
                return "An error occurred";
            },
            success(res: any) {
                const blobURL = URL.createObjectURL(res.data);

                const iframe: any = document.createElement('iframe');
                document.body.appendChild(iframe);

                iframe.style.display = 'none';
                iframe.src = blobURL;

                iframe.onload = () => {
                    setTimeout(() => {
                        iframe.focus();
                        iframe.contentWindow.print();

                    }, 1);
                }
                return "Completed";
            },
            finally() {
                setIsPrinting(false)
            }
        });
    }

    const formikX = useFormikX({
        initialValues: {
        },
        validationSchema: Yup.object({}),
        onSubmit: values => {
            const { modified, ...rest } = values
            toast.promise(
                updateDoc(
                    'Payment Entry',
                    id ?? '',
                    { ...rest }
                ),
                {
                    loading: 'Updating...',
                    error: (error: any) => {
                        const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                        return htmlSanitizer(err_msg?.message || "An error occurred");
                    },
                    success() {
                        return "Payment entry has been updated successfully.";
                    },
                }
            );
        }
    })

    const formik = formikX.formik;
    const showClearanceDate = clearanceDateShowMods.includes(get(data, 'mode_of_payment'))

    const editableConfigs = {
        posting_date: {
            formikX,
            name: "posting_date",
            editable: formik.values?.docstatus == 0,
            type: "input",
            inputType: 'date',
            onSave: formikX.formik.submitForm
        } as EditableTupleCardLineTextProps,
        clearance_date: {
            formikX,
            name: "clearance_date",
            editable: formik.values?.docstatus == 0,
            type: "input",
            inputType: 'date',
            onSave: formikX.formik.submitForm
        } as EditableTupleCardLineTextProps,
    }

    const actionByStatus = {
        0: [
            {
                text: 'Submit',
                onClick: () => {
                    showConfirmationDialog({
                        title: "Submit Payment Entry",
                        description: "Are you sure you want to submit this payment entry?",
                        onConfirm: submitHandler
                    })
                },
                buttonVariant: "default"
            },

            {
                text: "Delete",
                onClick: () => {
                    showConfirmationDialog({
                        title: "Delete Payment Entry",
                        description: "Are you sure you want to delete this payment entry?",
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
                        title: "Cancel Payment Entry",
                        description: "Are you sure you want to cancel this payment entry?",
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
                        title: "Delete Payment Entry",
                        description: "Are you sure you want to delete this payment entry?",
                        onConfirm: deleteHandler
                    })
                },
                buttonVariant: "destructive"
            },
        ]
    }

    const pageActions: PageHeaderActions = [
        ...get(actionByStatus, get(data, 'docstatus'), []),
        {
            text: "Print",
            onClick: print,
            buttonVariant: 'default',
            isDisabled: isPrinting
        },
    ]

    useEffect(() => {
        if (!isEmpty(data)) {
            formik.setValues(data)
        }
    }, [JSON.stringify(data)])

    return (
        <>
            <PageHeader enableBackButton isLoading={showLoading} title={get(data, 'name', '')} subtitle="Payment Entry"
                actions={pageActions} />

            {
                Boolean(showClearanceDate && get(data, 'docstatus') == 0) &&
                <MessageBox type="warning" title="Warning">
                    <p>Verify the clearance date before submit.</p>
                </MessageBox>
            }

            <div className="grid grid-cols-2 gap-3">
                <TupleCard isLoading={showLoading} title="Payment Information">
                    <TupleCardLine title="Payment Entry Number" value={get(data, 'name')} />
                    <TupleCardLine title="Payment Type" value={get(data, 'payment_type')} />
                    <TupleCardLine type={get(ModuleByType, get(data, 'party_type', '')) ? "link" : "text"}
                        onLinkClick={() => {
                            navigate(`/app/${get(ModuleByType, get(data, 'party_type', ''))}/${get(data, 'party')}`)
                        }} title={get(data, 'party_type', 'Customer')} value={get(data, 'party_name')} />
                    <TupleCardLine
                        title="Posting Date"
                        editableConfig={editableConfigs.posting_date}
                        value={get(formik, 'values.posting_date')} />
                    <TupleCardLine title="Received Total"
                        value={currencyFormatter(get(data, 'received_amount', 0))} />
                    <TupleCardLine title="Mode of Payment"
                        value={get(data, 'mode_of_payment')} />
                    <TupleCardLine title="Reference Number"
                        value={get(data, 'reference_no')} />
                    <TupleCardLine title="Reference Date"
                        value={get(data, 'reference_date')} />
                    {showClearanceDate ?
                        (<TupleCardLine title="Clearance Date" editableConfig={editableConfigs.clearance_date}
                            value={stringIsEmpty(get(formik, 'values.clearance_date'))} />)
                        : <></>
                    }
                </TupleCard>

                <TupleCard isLoading={showLoading} title="General Information">
                    <TupleCardLine type="badge" colorSchema={get(docStatusColorSchema, get(data, 'docstatus'))}
                        title="Document Status" value={get(docStatusMapper, get(data, 'docstatus'))} />
                    <TupleCardLine title="Created On" value={dateFormatter(get(data, 'creation'))} />
                    <TupleCardLine title="Modified On" value={dateFormatter(get(data, 'modified'))} />
                    <TupleCardLine title="Owner" value={get(data, 'owner')} />
                    <TupleCardLine title="Modified By" value={get(data, 'modified_by')} />
                </TupleCard>
            </div>

            <div className="grid grid-cols-2 gap-3">
                <TupleCard isLoading={showLoading} title="Account Information (From)">
                    <TupleCardLine title="Account Paid From" value={get(data, 'paid_from')} />
                    <TupleCardLine title="Account Balance (From)" value={currencyFormatter(get(data, 'paid_from_account_balance', 0))} />
                    <TupleCardLine title="Paid Amount" value={currencyFormatter(get(data, 'paid_amount', 0))} />
                </TupleCard>
                <TupleCard isLoading={showLoading} title="Account Information (To)">
                    <TupleCardLine title="Account Paid To" value={get(data, 'paid_to')} />
                    <TupleCardLine title="Account Balance (To)" value={currencyFormatter(get(data, 'paid_to_account_balance', 0))} />
                    <TupleCardLine title="Received Amount" value={currencyFormatter(get(data, 'received_amount', 0))} />
                </TupleCard>
            </div>
            <div className="grid grid-cols-2 gap-3">
                <TupleCard isLoading={showLoading} title="More Information">
                    <TupleCardLine title="In Words" value={get(data, 'in_words')} />
                    <TupleCardLine title="Remarks" value={get(data, 'remarks')} />
                </TupleCard>

                <TupleCard isLoading={showLoading} title="Entry Information">
                    <TupleCardLine title="Total Allocated Amount" value={currencyFormatter(get(data, 'total_allocated_amount', 0))} />
                    <TupleCardLine title="Unallocated Amount" value={currencyFormatter(get(data, 'unallocated_amount', 0))} />
                    <TupleCardLine title="Difference Amount" value={currencyFormatter(get(data, 'difference_amount', 0))} />
                </TupleCard>
            </div>

            <div className="mb-3">
                <PaymentEntryDeductionsTable
                    editable={false}
                    loading={showLoading}
                    id={id}
                    deductions={get(data, 'deductions')}
                />
            </div>

            <Panel title="Payment References">
                <PaymentEntryReferences id={id} />
            </Panel>
        </>
    )
}



export default ViewPaymentEntryPage


const ModuleByType = {
    "Supplier": 'supplier',
    "Customer": 'customer',
    "Employee": ''
}

const clearanceDateShowMods = ['Bank Draft', 'Cheque', 'Wire Transfer']


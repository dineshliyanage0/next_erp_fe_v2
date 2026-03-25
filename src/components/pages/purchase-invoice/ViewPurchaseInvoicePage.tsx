import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import TupleCard from "@/components/common/tuple-card/TupleCard.tsx";
import TupleCardLine, { EditableTupleCardLineTextProps } from "@/components/common/tuple-card/TupleCardLine.tsx";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog.tsx";
import useDisclosure from "@/components/hooks/useDisclosure";
import { useFormikX } from "@/components/hooks/useFormikX.tsx";
import { useObjChange } from "@/components/hooks/useObjChange.ts";
import { useTabs } from "@/components/hooks/useTabs";
import { htmlSanitizer } from "@/components/libs/libs";
import ItemListDataTable from "@/components/pages/purchase-invoice/components/ItemListDataTable.tsx";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PURCHASE_INVOICE, SALES_INVOICE } from "@/consts/methods.consts.ts";
import { docStatusColorSchema, docStatusColorSchemaV2, docStatusMapper, trueFalseTypoMapper, yesNoColorSchemaV2 } from "@/consts/schema.consts.ts";
import { PURCHASE_INVOICE_TAGS, PURCHASE_ORDER_TAGS, PURCHASE_RECEIPT_TAGS } from "@/consts/tag.consts.ts";
import { currencyFormatter, dateFormatter, frappeErrorHandler, stringIsEmpty } from "@/utils/utils.ts";
import { useLocalStorage } from "@uidotdev/usehooks";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { keyInvalidator, useFrappeCreateDoc, useFrappeDeleteDoc, useFrappeGetCall, useFrappePostCall, useFrappeUpdateDoc } from "frappe-react-hooks";
import { get, isArray, isEmpty } from "lodash";
import moment from "moment";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import AccountingLedgerDialog from "../ledger/AccountingLedgerDialog";
import Connections from "../purchase-order/connections/Connections";
import PaymentEntryListTable from "./components/PaymentEntryListTable";
import PrintTemplateSelector from "./components/PrintTemplateSelector";
import TaxAndChargeTable from "./components/TaxAndChargeTable";

const ViewPurchaseInvoicePage = () => {
    const { id } = useParams()
    const navigate = useNavigate()
    const tabProps = useTabs("general")

    const accountingLedgerDisclosure = useDisclosure()
    const printDisclosure = useDisclosure()

    const swrKey = PURCHASE_INVOICE_TAGS.VIEW + id
    const [isPrinting, setIsPrinting] = useState<boolean>(false)
    const [storeValue] = useLocalStorage('organization_details', '')
    const url = get(storeValue, 'url', '')

    const { showConfirmationDialog } = useConfirmationDialog()

    const { data: _data, isLoading } = useFrappeGetCall(PURCHASE_INVOICE.GET, { id }, id ? swrKey : null)
    const { updateDoc, loading } = useFrappeUpdateDoc({ invalidateKeys: [swrKey, PURCHASE_INVOICE_TAGS.LIST, PURCHASE_RECEIPT_TAGS.PURCHASE_INVOICE_LIST, PURCHASE_RECEIPT_TAGS.VIEW] })
    const { deleteDoc } = useFrappeDeleteDoc({ invalidateKeys: [PURCHASE_INVOICE_TAGS.LIST] })
    const { call: createReturnCall, loading: creatingReturn } = useFrappePostCall(PURCHASE_INVOICE.MAPPING_API);
    const {
        createDoc,
        loading: creating
    } = useFrappeCreateDoc({ invalidateKeys: [swrKey, PURCHASE_INVOICE_TAGS.LIST] })

    const { call: createPR, loading: creatingPR } = useFrappePostCall(
        PURCHASE_INVOICE.CREATE_PR,
        {
            invalidateKeys: [PURCHASE_ORDER_TAGS.VIEW, PURCHASE_ORDER_TAGS.LIST, swrKey]
        }
    )

    const data = get(_data, 'message')

    const loadingState = isLoading || loading || creatingPR
    const docstatus = get(data, 'docstatus', 0) || 0
    const disabelPrCreation = get(data, 'disable_pr_creation', false)

    const formikX = useFormikX({
        initialValues: {
            due_date: "",
            items: []
        },
        // validationSchema: Yup.object({
        //     // bill_no: Yup.string().required("Supplier invoice No. is required"),
        //     // bill_date: Yup.string().required("Supplier invoice Date is required"),
        // }),
        onSubmit(values) {
            return values
        }
    })

    const formik = formikX.formik;

    const editableConfigs = {
        custom_customer_reference: {
            formikX,
            name: "custom_customer_reference",
            type: "input",
            editable: !data?.docstatus
        } as EditableTupleCardLineTextProps,
        remarks: {
            formikX,
            name: "remarks",
            type: "textarea",
            editable: !data?.docstatus
        } as EditableTupleCardLineTextProps,
        posting_date: {
            formikX,
            name: "posting_date",
            type: "input",
            inputType: "date",
            editable: !data?.docstatus
        } as EditableTupleCardLineTextProps,
        due_date: {
            formikX,
            name: "due_date",
            inputType: "date",
            type: "input",
            editable: !data?.docstatus
        } as EditableTupleCardLineTextProps,
        bill_date: {
            formikX,
            name: "bill_date",
            inputType: "date",
            type: "input",
            editable: !data?.docstatus
        } as EditableTupleCardLineTextProps,
        bill_no: {
            formikX,
            name: "bill_no",
            type: "input",
            editable: !data?.docstatus
        } as EditableTupleCardLineTextProps,
    }

    const onUpdateDoc = async (value: any, successMsg: string) => {

        const valid = await formik.submitForm()

        if (!valid) return

        if (id) {
            toast.promise(updateDoc("Purchase Invoice", id, { ...value }), {
                loading: "Updating...",
                error: (error: Error) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success() {
                    return successMsg;
                }
            });
        } else {
            toast.error("The document id cannot be found")
        }
    }

    const onSaveHandler = (payload: any = {}) => showConfirmationDialog({
        onConfirm: () => {
            const { due_date, posting_date, discount_amount, payment_schedule = [], ...rest } = formik.values
            let new_payment_schedule = []

            if (due_date != get(data, 'due_date')) {
                if (payment_schedule) {
                    new_payment_schedule = payment_schedule?.map((item: any, index: number) => ({
                        ...item,
                        due_date: due_date
                    }))
                }
            }

            if (!isEmpty(payload)) {
                onUpdateDoc({
                    ...rest,
                    due_date: moment(due_date).format('YYYY-MM-DD'),
                    posting_date: moment(posting_date).format('YYYY-MM-DD'),
                    set_posting_time: 1,
                    discount_amount: +payload.discount_amount || 0,
                    custom_discount_breakup: payload.custom_discount_breakup,
                    payment_schedule: new_payment_schedule
                }, "Purchase invoice details updated successfully")

                return
            }

            onUpdateDoc({
                ...rest,
                due_date: moment(due_date).format('YYYY-MM-DD'),
                posting_date: moment(posting_date).format('YYYY-MM-DD'),
                set_posting_time: 1,
                "discount_amount": +discount_amount,
                payment_schedule: new_payment_schedule
            }, "Purchase invoice details updated successfully")
        },
        description: "Are you sure, You want to update this document?"
    })

    const onSubmitHandler = () => showConfirmationDialog({
        onConfirm: () => onUpdateDoc({ docstatus: 1 }, "Document submitted successfully"),
        description: "Are you sure, You want to submit this document?"
    })

    const onCancelHandler = () => showConfirmationDialog({
        onConfirm: () => onUpdateDoc({ docstatus: 2 }, "Document canceled successfully"),
        description: `Are you sure!, Permanently cancel ${id}`
    })

    const deleteHandler = () => {
        toast.promise(deleteDoc('Purchase Invoice', id,), {
            loading: 'Deleting...',
            error: (error: any) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return htmlSanitizer(err_msg?.message || "An error occurred");
            },
            success() {
                keyInvalidator([swrKey, PURCHASE_INVOICE_TAGS.PAYMENTS + id])
                navigate("/app/purchase-invoice")
                return "Purchase invoice has been deleted successfully.";
            },
            finally() {
            },
        });
    }

    const generatePurchaseReceipt = () => showConfirmationDialog({
        onConfirm: () => {
            toast.promise(createPR({ name: id }), {
                error: (error: Error) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success(response) {
                    keyInvalidator([swrKey, PURCHASE_ORDER_TAGS.PURCHASE_RECEIPT_LIST + id, PURCHASE_RECEIPT_TAGS.LIST, PURCHASE_RECEIPT_TAGS.VIEW, PURCHASE_INVOICE_TAGS.LIST])
                    navigate(`/app/purchase-receipt/${get(response, 'message.name')}`)
                    return "Purchase Receipt generation successfully";
                }
            });
        },
        description: "Are you sure, You want to generate purchase receipt?"
    })

    const { isChanged, setInitialObj } = useObjChange(formik.values)

    useEffect(() => {
        const values = {
            due_date: data?.due_date,
            posting_date: data?.posting_date,
            discount_amount: data?.discount_amount,
            custom_tax_included_in_basic_rate: data?.custom_tax_included_in_basic_rate,
            custom_is_tax_invoice: data?.custom_is_tax_invoice,
            items: (data?.items),
            name: data?.name,
            bill_no: data?.bill_no,
            bill_date: data?.bill_date,
            remarks: data?.remarks,
            custom_customer_reference: data?.custom_customer_reference,
            custom_discount_breakup: data?.custom_discount_breakup || [],
            grand_total: get(data, 'grand_total', 0),
            total: get(data, 'total', 0),
            net_total: get(data, 'net_total', 0),
            total_taxes_and_charges: get(data, 'total_taxes_and_charges', 0),
        }
        formik.setValues(values)
        setInitialObj(values)
    }, [JSON.stringify(data)])

    const ledgerActions = [
        {
            text: "Accounting Ledger",
            onClick: accountingLedgerDisclosure.onOpen,
            buttonVariant: "default"
        },
    ];

    const returnInvoiceHandler = () => {
        createReturnCall({
            method: PURCHASE_INVOICE.GET_RETURN_INVOICE_MAPPED_MODEL,
            source_name: id
        }).then((value: any) => {
            toast.promise(createDoc('Purchase Invoice', {
                ...value?.message,
                "custom_customer_reference": get(data, 'custom_customer_reference', ''),
                "custom_with_payment": get(data, 'custom_with_payment', 0),
                "custom_is_tax_invoice": get(data, 'custom_is_tax_invoice', 0),
                "custom_tax_included_in_basic_rate": get(data, 'custom_tax_included_in_basic_rate'),
                "update_outstanding_for_self": 0,
                "posting_date": moment().format('YYYY-MM-DD'),
                "posting_time": moment().format('HH:mm:ss'),
                "set_posting_time": 1
            }),
                {
                    error: (error: any) => {
                        const err_msg = error._server_messages ? JSON.parse(error._server_messages) : null

                        if (isArray(err_msg)) {
                            let err_message = JSON.parse(err_msg[0])
                            return htmlSanitizer(err_message?.message || "An error occurred");
                        }
                        return frappeErrorHandler(error)
                    },
                    success(response) {
                        keyInvalidator([swrKey, PURCHASE_INVOICE_TAGS.LIST, PURCHASE_INVOICE_TAGS.LIST])
                        navigate(`/app/purchase-invoice-return/${get(response, 'name')}`)
                        return "Purchase Return generation successfully";
                    }
                });
        }).catch((error: any) => {
            return frappeErrorHandler(error)
        })
    }

    const actionByStatus = {
        0: [
            {
                text: isChanged ? "Save" : "Submit",
                isDisabled: data?.docstatus,
                onClick: () => isChanged ? onSaveHandler() : onSubmitHandler(),
                buttonVariant: "default"
            },
            {
                text: "Delete",
                onClick: () => {
                    showConfirmationDialog({
                        title: "Delete Purchase Invoice",
                        description: "Are you sure you want to delete this Purchase invoice?",
                        onConfirm: deleteHandler
                    })
                },
                buttonVariant: "destructive"
            },
        ],
        1: data?.status === "Unpaid" ? [
            {
                text: "Cancel",
                onClick: () => onCancelHandler(),
                buttonVariant: "destructive"
            },
            {
                text: "Create Payment Entry",
                onClick: () => {
                    navigate(`/app/payment-entry/new?pi=${id}`)
                },
                buttonVariant: 'default'
            },
            {
                text: "Create Purchase Receipt",
                onClick: () => generatePurchaseReceipt(),
                buttonVariant: "default",
                hide: disabelPrCreation
            },
            {
                text: "Create Return",
                onClick: () => {
                    showConfirmationDialog({
                        title: "Purchase Invoice Return",
                        description: "Are you sure you want to return this purchase invoice?",
                        onConfirm: returnInvoiceHandler
                    })
                },
                buttonVariant: 'default',
                hide: ["Return", "Credit Note Issued"].includes(get(data, 'status'))
            },
            ...ledgerActions
        ] : [
            {
                text: "Cancel",
                onClick: () => onCancelHandler(),
                buttonVariant: "destructive"
            },
            {
                text: "Create Payment Entry",
                onClick: () => {
                    navigate(`/app/payment-entry/new?pi=${id}`)
                },
                hide: !["Unpaid", "Partly Paid", "Overdue"].includes(data?.status),
                buttonVariant: 'default'
            },
            {
                text: "Create Return",
                onClick: () => {
                    showConfirmationDialog({
                        title: "Purchase Invoice Return",
                        description: "Are you sure you want to return this purchase invoice?",
                        onConfirm: returnInvoiceHandler
                    })
                },
                buttonVariant: 'default',
                hide: ["Return", "Debit Note Issued"].includes(get(data, 'status'))
            },
            ...ledgerActions
        ],
        2: [
            {
                text: "Delete",
                onClick: () => {
                    showConfirmationDialog({
                        title: "Delete Purchase Invoice",
                        description: "Are you sure you want to delete this Purchase invoice?",
                        onConfirm: deleteHandler
                    })
                },
                buttonVariant: "destructive"
            },
        ],
    }

    const pageActions: PageHeaderActions = [
        ...get(actionByStatus, get(data, 'docstatus'), []),
        {
            text: "Print",
            onClick: printDisclosure.onOpen,
            buttonVariant: 'default'
        }
    ]

    return (
        <>
            <PageHeader status={get(data, 'status')} statusColorSchema={docStatusColorSchemaV2[get(data, 'status')]} formik={formik} enableBackButton isLoading={isLoading} title={id ?? ""} subtitle="Purchase Invoice"
                actions={pageActions} />

            <PrintTemplateSelector disclosure={printDisclosure} id={id as any} />

            <AccountingLedgerDialog
                disclosure={accountingLedgerDisclosure}
                docType="Purchase Invoice"
                docName={id}
            />

            <Tabs {...tabProps}>
                <Panel>
                    <TabsList>
                        <TabsTrigger value="general">
                            General Information
                        </TabsTrigger>
                        <TabsTrigger value="payments">
                            Payments
                        </TabsTrigger>
                        <TabsTrigger value="connections">
                            Connections
                        </TabsTrigger>
                    </TabsList>
                </Panel>

                <TabsContent value="general" className="mt-3">
                    <div className="grid grid-cols-2 gap-3">
                        <TupleCard isLoading={isLoading} title="Invoice Information">
                            <TupleCardLine
                                title="Order Number"
                                value={data?.name}
                            />

                            <TupleCardLine
                                type="link"
                                onLinkClick={() => {
                                    navigate(`/app/supplier/${data?.supplier}`)
                                }}
                                title="Supplier"
                                value={stringIsEmpty(data?.supplier_name)}
                            />

                            <TupleCardLine
                                title="Supplier Reference"
                                value={stringIsEmpty(get(formik, 'values.custom_customer_reference'))}
                                editableConfig={editableConfigs.custom_customer_reference}
                            />

                            <TupleCardLine
                                title="Posting Date"
                                value={stringIsEmpty(formik.values?.posting_date)}
                                editableConfig={editableConfigs.posting_date}
                            />

                            <TupleCardLine
                                title="Due Date"
                                editableConfig={editableConfigs.due_date}
                                value={stringIsEmpty(formik.values.due_date)}
                            />

                            <TupleCardLine
                                title="Grand Total"
                                value={currencyFormatter(get(data, 'grand_total', 0).toFixed(2))}
                            />

                            <TupleCardLine
                                title="Outstanding Amount"
                                value={currencyFormatter(get(data, 'outstanding_amount', 0).toFixed(2))}
                            />

                            <TupleCardLine
                                type="badge"
                                colorSchema={docStatusColorSchemaV2[data?.status]}
                                title="Status"
                                value={data?.status}
                            />

                            <TupleCardLine
                                type="badge"
                                colorSchema={yesNoColorSchemaV2[data?.custom_tax_included_in_basic_rate]}
                                title="Tax included in Basic Rate?"
                                value={trueFalseTypoMapper[data?.custom_tax_included_in_basic_rate]}
                            />

                            <TupleCardLine
                                type="badge"
                                colorSchema={yesNoColorSchemaV2[data?.custom_is_tax_invoice]}
                                title="Is Tax Invoice?"
                                value={trueFalseTypoMapper[data?.custom_is_tax_invoice]}
                            />

                        </TupleCard>

                        <div className="">
                            <TupleCard isLoading={loadingState} title="Document Information">
                                <TupleCardLine
                                    type="badge"
                                    colorSchema={docStatusColorSchema[data?.docstatus]}
                                    title="Document Status" value={docStatusMapper[data?.docstatus]}
                                />

                                <TupleCardLine
                                    title="Created On"
                                    value={dateFormatter(data?.creation)}
                                />

                                <TupleCardLine
                                    title="Modified On"
                                    value={dateFormatter(data?.modified)}
                                />

                                <TupleCardLine
                                    title="Owner"
                                    value={data?.owner}
                                />

                                <TupleCardLine
                                    title="Modified By"
                                    value={data?.modified_by}
                                />

                            </TupleCard>

                            <TupleCard isLoading={loadingState} title="Invoice References">
                                <TupleCardLine
                                    editableConfig={editableConfigs.remarks}
                                    title="Remarks"
                                    value={stringIsEmpty(formik.values?.remarks)}
                                />

                                <TupleCardLine
                                    editableConfig={editableConfigs.bill_no}
                                    title="Supplier Inv. No. (Bill No)"
                                    value={stringIsEmpty(formik.values?.bill_no)}
                                />

                                <TupleCardLine
                                    editableConfig={editableConfigs.bill_date}
                                    title="Supplier Inv. Date (Bill Date)"
                                    value={stringIsEmpty(formik.values?.bill_date)}
                                />

                            </TupleCard>
                        </div>
                    </div>

                    <Panel title="Items">
                        <ItemListDataTable onSave={onSaveHandler} docstatus={docstatus} isEditable={!data?.docstatus} parentFormik={formik} />
                    </Panel>

                    <div className="mt-3">
                        <Panel title="Taxes">
                            <TaxAndChargeTable data={get(data, 'taxes', [])} />
                        </Panel>
                    </div>

                </TabsContent>

                <TabsContent value="payments" className="mt-3">
                    <Panel title="Payments">
                        <PaymentEntryListTable />
                    </Panel>
                </TabsContent>

                <TabsContent value="connections" className="mt-3">
                    <div className="mt-3">
                        <Panel title="Connections">
                            <Connections docType={"Purchase Invoice"} docName={id} />
                        </Panel>
                    </div>
                </TabsContent>

            </Tabs>

        </>
    )
}

export default ViewPurchaseInvoicePage
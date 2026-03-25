import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import TupleCard from "@/components/common/tuple-card/TupleCard.tsx";
import TupleCardLine, { EditableTupleCardLineDropdownProps, EditableTupleCardLineTextProps } from "@/components/common/tuple-card/TupleCardLine.tsx";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog.tsx";
import useDisclosure from "@/components/hooks/useDisclosure";
import { useFormikX } from "@/components/hooks/useFormikX.tsx";
import { useObjChange } from "@/components/hooks/useObjChange.ts";
import { useSwrKey } from "@/components/hooks/useSwrKey";
import { useTabs } from "@/components/hooks/useTabs";
import { htmlSanitizer } from "@/components/libs/libs";
import ItemListDataTable from "@/components/pages/purchase-invoice/components/ItemListDataTable.tsx";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PURCHASE_INVOICE_RETURN } from "@/consts/methods.consts.ts";
import { docStatusColorSchema, docStatusColorSchemaV2, docStatusMapper, trueFalseTypoMapper, yesNoColorSchemaV2, yesNoColorSchemaV3, yesNoOptions } from "@/consts/schema.consts.ts";
import { PURCHASE_INVOICE_RETURN_TAGS, PURCHASE_INVOICE_TAGS } from "@/consts/tag.consts.ts";
import { currencyFormatter, dateFormatter, frappeErrorHandlerV2, stringIsEmpty } from "@/utils/utils.ts";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { keyInvalidator, useFrappeDeleteDoc, useFrappeGetCall, useFrappeUpdateDoc } from "frappe-react-hooks";
import { get, isEmpty } from "lodash";
import moment from "moment";
import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import AccountingLedgerDialog from "../ledger/AccountingLedgerDialog";
import Connections from "../purchase-order/connections/Connections";
import PaymentEntryListTable from "./components/PaymentEntryListTable";
import PrintTemplateSelector from "./components/PrintTemplateSelector";
import TaxAndChargeTable from "./components/TaxAndChargeTable";

const ViewPurchaseInvoiceReturnPage = () => {
    const { id }: any = useParams()
    const navigate = useNavigate()
    const tabProps = useTabs("general")

    const accountingLedgerDisclosure = useDisclosure()
    const printDisclosure = useDisclosure()

    const swrKey: any = id ? useSwrKey(PURCHASE_INVOICE_RETURN_TAGS.VIEW, [id]) : null
    const { showConfirmationDialog } = useConfirmationDialog()

    const { data: _data, isLoading } = useFrappeGetCall(PURCHASE_INVOICE_RETURN.GET, { id }, id ? swrKey : null)
    const { updateDoc, loading } = useFrappeUpdateDoc({})
    const { deleteDoc } = useFrappeDeleteDoc()

    const data = get(_data, 'message')

    const loadingState = isLoading || loading
    const docstatus = get(data, 'docstatus', 0) || 0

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
        update_outstanding_for_self: {
            formikX,
            name: "update_outstanding_for_self",
            type: "dropdown",
            options: yesNoOptions,
            editable: !data?.docstatus
        } as EditableTupleCardLineDropdownProps,
        update_billed_amount_in_purchase_order: {
            formikX,
            name: "update_billed_amount_in_purchase_order",
            type: "dropdown",
            options: yesNoOptions,
            editable: !data?.docstatus
        } as EditableTupleCardLineDropdownProps,
        update_billed_amount_in_purchase_receipt: {
            formikX,
            name: "update_billed_amount_in_purchase_receipt",
            type: "dropdown",
            options: yesNoOptions,
            editable: !data?.docstatus
        } as EditableTupleCardLineDropdownProps,
    }


    const onUpdateDoc = async (value: any, successMsg: string) => {

        const valid = await formik.submitForm()

        if (!valid) return

        if (id) {
            toast.promise(updateDoc("Purchase Invoice", id, { ...value }), {
                loading: "Updating...",
                error: (error: Error) => {
                    return frappeErrorHandlerV2(error)
                },
                success() {
                    keyInvalidator([swrKey, PURCHASE_INVOICE_TAGS.LIST, PURCHASE_INVOICE_RETURN_TAGS.LIST, PURCHASE_INVOICE_TAGS.VIEW])
                    return successMsg;
                }
            });
        } else {
            toast.error("The document id cannot be found")
        }
    }

    const onSaveHandler = (payload: any = {}) => showConfirmationDialog({
        onConfirm: () => {
            const { due_date, posting_date, discount_amount, ...rest } = formik.values

            if (!isEmpty(payload)) {
                onUpdateDoc({
                    ...rest,
                    due_date: moment(due_date).format('YYYY-MM-DD'),
                    posting_date: moment(posting_date).format('YYYY-MM-DD'),
                    set_posting_time: 1,
                    discount_amount: +payload.discount_amount || 0,
                    custom_discount_breakup: payload.custom_discount_breakup
                }, "Purchase invoice return details updated successfully")

                return
            }

            onUpdateDoc({
                ...rest,
                due_date: moment(due_date).format('YYYY-MM-DD'),
                posting_date: moment(posting_date).format('YYYY-MM-DD'),
                set_posting_time: 1,
                "discount_amount": +discount_amount
            }, "Purchase invoice return details updated successfully")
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
                keyInvalidator([swrKey, PURCHASE_INVOICE_TAGS.LIST, PURCHASE_INVOICE_RETURN_TAGS.LIST, PURCHASE_INVOICE_TAGS.VIEW])
                navigate("/app/purchase-invoice-return", { replace: true })
                return "Purchase invoice has been deleted successfully.";
            },
            finally() {
            },
        });
    }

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
            update_outstanding_for_self: get(data, 'update_outstanding_for_self'),
            update_billed_amount_in_purchase_order: get(data, 'update_billed_amount_in_purchase_order'),
            update_billed_amount_in_purchase_receipt: get(data, 'update_billed_amount_in_purchase_receipt')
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
        1: data?.outstanding_amount > 0 ? [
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
            ...ledgerActions
        ] : [
            {
                text: "Cancel",
                onClick: () => onCancelHandler(),
                buttonVariant: "destructive"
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
        },
    ]

    return (
        <>
            <PageHeader status={get(data, 'status')} statusColorSchema={docStatusColorSchemaV2[get(data, 'status')]} formik={formik} enableBackButton isLoading={isLoading} title={id ?? ""} subtitle="Debit Note"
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
                            {Boolean(get(data, 'return_against', 0)) ? <TupleCardLine
                                title="Update Outstanding for Self"
                                value={trueFalseTypoMapper[`${get(formik.values, 'update_outstanding_for_self', "0") || "0"}`]}
                                type="badge"
                                colorSchema={yesNoColorSchemaV3[get(formik.values, 'update_outstanding_for_self', 0)]}
                                editableConfig={editableConfigs.update_outstanding_for_self} /> : <></>}

                            {Boolean(get(data, 'return_against', 0)) ? <TupleCardLine
                                title="Update Billed Amount in Purchase Order"
                                value={trueFalseTypoMapper[`${get(formik.values, 'update_billed_amount_in_purchase_order', "0") || "0"}`]}
                                type="badge"
                                colorSchema={yesNoColorSchemaV3[get(formik.values, 'update_billed_amount_in_purchase_order', 0)]}
                                editableConfig={editableConfigs.update_billed_amount_in_purchase_order} /> : <></>
                            }
                            {Boolean(get(data, 'return_against', 0)) ? <TupleCardLine
                                title="Update Billed Amount in Purchase Receipt"
                                value={trueFalseTypoMapper[`${get(formik.values, 'update_billed_amount_in_purchase_receipt', "0") || "0"}`]}
                                type="badge"
                                colorSchema={yesNoColorSchemaV3[get(formik.values, 'update_billed_amount_in_purchase_receipt', 0)]}
                                editableConfig={editableConfigs.update_billed_amount_in_purchase_receipt} /> : <></>
                            }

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

                            {
                                Boolean(get(data, 'is_return') && get(data, 'return_against')) ?
                                    (<TupleCardLine type={get(data, 'is_return') ? 'link' : undefined} onLinkClick={() => {
                                        navigate(`/app/purchase-invoice/${get(data, 'return_against')}`)
                                    }} title="Return Against" value={get(data, 'return_against')} />) : <></>
                            }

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

                    <Panel title="Items" >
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

export default ViewPurchaseInvoiceReturnPage
import Tag from "@/components/common/custom-tag/Tag";
import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import MessageBox from "@/components/common/message-box/MessageBox";
import Modal from "@/components/common/modal/Modal";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import PrintTemplateSelector from "@/components/common/print-template-selector/PrintTemplateSelector";
import TupleCard from "@/components/common/tuple-card/TupleCard.tsx";
import TupleCardLine, {
    EditableTupleCardLineDateProps,
    EditableTupleCardLineDropdownProps,
    EditableTupleCardLineTextProps
} from "@/components/common/tuple-card/TupleCardLine.tsx";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog";
import useDisclosure from "@/components/hooks/useDisclosure.tsx";
import { useFormikX } from "@/components/hooks/useFormikX.tsx";
import useIsLoading from "@/components/hooks/useIsLoading.ts";
import { useObjChange } from "@/components/hooks/useObjChange";
import { useSwrKey } from "@/components/hooks/useSwrKey";
import { useTabs } from "@/components/hooks/useTabs";
import { htmlSanitizer } from "@/components/libs/libs";
import ItemListDataTable from "@/components/pages/invoice/components/ItemListDataTable.tsx";
import OutstandConfirmationDialog from "@/components/pages/invoice/components/OutstandConfirmationDialog.tsx";
import PaymentListDataTable from "@/components/pages/invoice/components/PaymentListDataTable.tsx";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { COMMON, COMPANY, SALES_INVOICE } from "@/consts/methods.consts";
import { docStatusColorSchema, docStatusColorSchemaV2, docStatusMapper } from "@/consts/schema.consts";
import { COMPANY_TAGS, CREDIT_LIMIT_APPROVAL_TAG, DASHBOARD_TAGS, DELIVERY_NOTE_TAGS, PUMPER_TAGS, SALES_INVOICE_RETURN_TAG, SALES_INVOICE_TAG, SALES_ORDER_TAGS, SHIFT_TAG } from "@/consts/tag.consts";
import { currencyFormatter, dateFormatter, frappeErrorHandler } from "@/utils/utils";
import { useFormik } from "formik";
import { keyInvalidator, useFrappeCreateDoc, useFrappeDeleteDoc, useFrappeGetCall, useFrappeGetDoc, useFrappePostCall, useFrappeUpdateDoc } from "frappe-react-hooks";
import { debounce, get, isArray, isEmpty, size } from "lodash";
import moment from "moment";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";
import AccountingLedgerDialog from "../ledger/AccountingLedgerDialog";
import StockLedgerDialog from "../ledger/StockLedgerDialog";
import Connections from "../purchase-order/connections/Connections";

const ViewSalesInvoicePage = () => {
    const { id }: any = useParams()
    const tabProps = useTabs("general")

    const accountingLedgerDisclosure = useDisclosure()
    const stockLedgerDisclosure = useDisclosure()

    const { showConfirmationDialog } = useConfirmationDialog();
    const [openAddItemModal, setOpenAddItemModal] = useState(false)

    const swrKey = 'sales-invoice-view' + id
    const approvalSwrKey = useSwrKey(SALES_INVOICE_TAG.GET_CREDIT_APPROVAL, id)

    const { data: companySettings } = useFrappeGetCall(COMPANY.GET_SETTINGS, {}, COMPANY_TAGS.GET_SETTINGS)
    const { call, loading } = useFrappePostCall(SALES_INVOICE.GET_ITEM_EXTRA_DETAILS);
    const { call: itemPriceCall } = useFrappePostCall(SALES_INVOICE.GET_ITEM_PRICE_WITH_PRICE_RULES);
    const { data: pricingRuleEnabled } = useFrappeGetCall(SALES_INVOICE.ENABLE_PRICE_RULE)
    const { call: createReturnCall, loading: creatingReturn } = useFrappePostCall(SALES_INVOICE.MAPPING_API);


    const { data: creditApprovalDoc } = useFrappeGetCall(
        SALES_INVOICE.GET_CREDIT_APPROVAL,
        { id: id },
        approvalSwrKey
    )
    const {
        createDoc,
        loading: creating
    } = useFrappeCreateDoc({ invalidateKeys: [swrKey, SALES_INVOICE_TAG.LIST] })

    const {
        createDoc: ApprovalDoc,
        loading: creatingApprovalDoc
    } = useFrappeCreateDoc()

    const navigate = useNavigate();
    const disclosure = useDisclosure()
    const printDisclosure = useDisclosure()

    const { data: _data, isLoading } = useFrappeGetCall(
        SALES_INVOICE.GET,
        { id },
        swrKey
    )

    const data = get(_data, 'message')
    const isPricingRuleEnabled = get(pricingRuleEnabled, 'message', 0)
    const hasInvoiceTags = get(companySettings, "message.sales_invoice_tags") || false
    const company = get(companySettings, "message.name")
    const isDraft = get(data, 'docstatus') == 0 ? true : false
    const creditApproval = get(creditApprovalDoc, 'message', {})
    const hasCreditApproval = get(data, 'is_exist_credit_approval', false)

    const { deleteDoc, loading: deleting } = useFrappeDeleteDoc({
        invalidateKeys: [
            SALES_INVOICE_TAG.LIST, SHIFT_TAG.CARDS_INVOICE_LIST, SHIFT_TAG.CASH_INVOICE_LIST,
            SHIFT_TAG.CREDIT_INVOICE_LIST, SHIFT_TAG.NUMBER_CARD_VALUES
        ]
    })

    const {
        updateDoc,
        loading: updating
    } = useFrappeUpdateDoc({
        invalidateKeys: [
            swrKey, SALES_INVOICE_TAG.LIST, SALES_ORDER_TAGS.SALES_ORDER_LIST, SALES_ORDER_TAGS.SALES_ORDER_LIST,
            SALES_ORDER_TAGS.SALES_ORDER_VIEW, DASHBOARD_TAGS.NUMBER_CARD_VALUES, SHIFT_TAG.CARDS_INVOICE_LIST,
            SHIFT_TAG.CASH_INVOICE_LIST, SHIFT_TAG.CREDIT_INVOICE_LIST, SHIFT_TAG.NUMBER_CARD_VALUES
        ]
    })

    const formikX = useFormikX({
        initialValues: {},
        validationSchema: Yup.object({}),
        onSubmit(values) {
            const { discount_amount } = formik.values
            const modifiedValues = {
                ...values,
                posting_date: moment(get(values, 'posting_date')).format('YYYY-MM-DD'),
                set_posting_time: 1,
                "discount_amount": +discount_amount
            }

            if (id) {
                toast.promise(updateDoc("Sales Invoice", id, modifiedValues), {
                    loading: 'Saving',
                    error: (error: any) => {
                        const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                        return htmlSanitizer(err_msg?.message || "An error occurred");
                    },
                    success() {
                        return "Sales invoice updated successfully";
                    },
                });
            } else {
                toast.error("The document id cannot be found")
            }
        }
    })

    const addItemFormik = useFormik({
        initialValues: {} as any,
        validationSchema: Yup.object({
            item_code: Yup.string().required("Item is required"),
            qty: Yup.number().required("Quantity is required").typeError('only numbers are allowed'),
            warehouse: Yup.string().required("warehouse is required"),
            discount_amount: Yup.number().typeError('only numbers are allowed').min(0, 'Discount amount cannot be negative'),
        }),
        onSubmit: async (values) => {
            if (!pumpValidation()) return
            const tableData = get(formik.values, 'items', [])

            const { price_list_rate, ...updatedValues } = values;
            const finalValues = isPricingRuleEnabled ? updatedValues : values;

            try {
                const lineDetailsResponse = await call({
                    ...finalValues,
                    customer: get(data, 'customer')
                })
                const lineDetails = get(lineDetailsResponse, 'message', {})

                const { price_list_rate, ...updatedLineValues } = lineDetails;
                const finalLineValues = isPricingRuleEnabled ? updatedLineValues : lineDetails;

                updateDoc('Sales Invoice', id, {
                    items: [
                        ...tableData, {
                            ...finalLineValues,
                            amount: get(lineDetails, 'line_total'),
                            idx: size(tableData) + 1,
                            custom_pump: values?.custom_pump
                        }
                    ]
                }).catch((error: any) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    toast.error(htmlSanitizer(err_msg?.message || "An error occurred"))
                })

                addItemFormik.resetForm()
                setOpenAddItemModal(false)
            } catch (error: any) {
                toast.error('something went wrong')
                throw error
            }
        }
    });

    const {
        data: itemData,
        isLoading: itemIsLoading
    } = useFrappeGetDoc("Item", addItemFormik.values.item_code, addItemFormik.values.item_code ? addItemFormik.values.item_code : null)
    const pumpValidation = () => {
        if (itemData?.item_group === "Fuel" && !Boolean(addItemFormik.values?.custom_pump)) {
            addItemFormik.setFieldError("custom_pump", "Pump is required")
            return false
        }
        return true
    }

    const showLoading = useIsLoading(deleting, updating, isLoading, loading, itemIsLoading)
    const isEditable = get(data, 'docstatus') == 0 ? true : false

    const formik = formikX.formik;

    const { isChanged, setInitialObj } = useObjChange(formik.values)

    const hasOutstanding = () => {
        const cusRef = get(data, 'custom_customer_reference')
        const outStandAmount = get(data, 'outstanding_amount', 0)

        return cusRef === "SHIFT INVOICE" && outStandAmount !== 0 && get(data, 'docstatus') == 1;
    }

    useEffect(() => {
        if (!isEmpty(data)) {
            const values = {
                posting_date: get(data, 'posting_date'),
                custom_customer_reference: get(data, 'custom_customer_reference'),
                custom_sales_person: get(data, 'custom_sales_person'),
                custom_sales_person_title: get(data, 'custom_sales_person_title'),
                posting_time: moment(get(data, 'posting_time'), "HH:mm:ss.SSSSSS").format('HH:mm'),
                items: get(data, 'items'),
                discount_amount: get(data, 'discount_amount'),
                custom_with_payment: get(data, 'custom_with_payment'),
                due_date: get(data, 'due_date'),
                remarks: get(data, 'remarks')
            }
            formik.setValues(values)
            setInitialObj(values)
        }
    }, [JSON.stringify(data)])

    const transactionDate = get(data, 'posting_date')

    const priceListRate = get(addItemFormik.values, 'price_list_rate')
    const customer = get(data, 'customer')
    const isCreditLimitExceed = get(data, 'is_credit_limit_exceed')

    useEffect(() => {
        const fetchItemPrice = () => {
            itemPriceCall({
                item_code: addItemFormik.values.item_code,
                transaction_date: transactionDate,
                qty: addItemFormik.values.qty,
                customer: customer
            }).then((data) => {
                const itemPrice = get(data, "message.price_list_rate", null);
                const pricingRule = get(data, "message.pricing_rule")

                if (priceListRate != itemPrice) {
                    addItemFormik.setFieldValue('price_list_rate', itemPrice)
                    addItemFormik.setFieldValue('pricing_rule', pricingRule)
                }
            }).catch((error) => {
                console.error("Error fetching item price:", error);
            })
        };

        const debouncedFetchItemPrice = debounce(fetchItemPrice, 500);

        debouncedFetchItemPrice();

        return () => {
            debouncedFetchItemPrice.cancel();
        };
    }, [addItemFormik.values.qty, addItemFormik.values.item_code]);

    const selectedItemPrice = get(addItemFormik.values, 'price_list_rate')

    useEffect(() => {
        if (get(addItemFormik.values, 'item_code')) {
            addItemFormik.setFieldValue('price_list_rate', selectedItemPrice ? selectedItemPrice : 0)
        }
    }, [JSON.stringify(selectedItemPrice)])

    const editableConfigs = {
        due_date: {
            formikX,
            name: "due_date",
            type: "date",
            editable: false
        } as EditableTupleCardLineDateProps,
        posting_date: {
            formikX,
            name: "posting_date",
            type: "input",
            inputType: 'date',
            editable: isEditable
        } as EditableTupleCardLineTextProps,
        posting_time: {
            formikX,
            name: "posting_time",
            type: "input",
            inputType: 'time',
            editable: isEditable
        } as EditableTupleCardLineTextProps,
        custom_customer_reference: {
            formikX,
            name: "custom_customer_reference",
            type: "input",
            editable: isEditable
        } as EditableTupleCardLineTextProps,
        remarks: {
            formikX,
            name: "remarks",
            type: "input",
            editable: isEditable
        } as EditableTupleCardLineTextProps,
        custom_with_payment: {
            formikX,
            name: "custom_with_payment",
            type: "dropdown",
            options: WITH_PAYMENT_OPTIONS,
            editable: isEditable
        } as EditableTupleCardLineDropdownProps,
        set_posting_time: {
            formikX,
            name: "set_posting_time",
            type: "dropdown",
            options: ["No", "Yes"].map((item, index) => ({ label: item, value: index })),
            editable: isEditable
        } as EditableTupleCardLineDropdownProps,
    }

    const submitHandler = () => {
        toast.promise(updateDoc('Sales Invoice', id, { "docstatus": 1 }), {
            loading: 'Submitting...',
            error: (error: any) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return htmlSanitizer(err_msg?.message || "An error occurred");
            },
            success() {
                const paymentTableSwrKey = 'sales-invoice-payments' + id
                keyInvalidator([
                    DELIVERY_NOTE_TAGS.LIST,
                    DELIVERY_NOTE_TAGS.VIEW,
                    SALES_ORDER_TAGS.SALES_ORDER_VIEW,
                    SALES_ORDER_TAGS.SALES_ORDER_LIST,
                    paymentTableSwrKey])
                return "Sales Invoice has been submitted successfully.";
            }
        });

    }

    const cancelHandler = () => {
        toast.promise(updateDoc('Sales Invoice', id, { "docstatus": 2 }), {
            loading: 'Canceling...',
            error: (error: any) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return htmlSanitizer(err_msg?.message || "An error occurred");
            },
            success() {
                if (get(data, 'custom_customer_reference') === "SHIFT INVOICE") {
                    keyInvalidator([
                        DELIVERY_NOTE_TAGS.LIST,
                        DELIVERY_NOTE_TAGS.VIEW,
                        SALES_ORDER_TAGS.SALES_ORDER_VIEW,
                        SALES_ORDER_TAGS.SALES_ORDER_LIST
                    ])
                }

                return "Sales Invoice has been cancelled successfully.";
            },
        });

    }

    const deleteHandler = () => {
        toast.promise(deleteDoc('Sales Invoice', id,), {
            loading: 'Deleting...',
            error: (error: any) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return htmlSanitizer(err_msg?.message || "An error occurred");
            },
            success() {
                keyInvalidator([SHIFT_TAG.SHIFT, 'sales'])
                navigate("/app/invoice")
                return "Sales Invoice has been deleted successfully.";
            },
        });
    }

    const returnInvoiceHandler = () => {
        createReturnCall({
            method: SALES_INVOICE.GET_RETURN_INVOICE_MAPPED_MODEL,
            source_name: id
        }).then((value: any) => {
            toast.promise(createDoc('Sales Invoice', {
                ...value?.message,
                "custom_customer_reference": get(data, 'custom_customer_reference', ''),
                "custom_with_payment": get(data, 'custom_with_payment', 0),
                "update_outstanding_for_self": 0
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
                        keyInvalidator([swrKey, SALES_INVOICE_TAG.LIST, SALES_INVOICE_RETURN_TAG.LIST])
                        navigate(`/app/invoice-return/${get(response, 'name')}`)
                        return "Sales Return generation successfully";
                    }
                });
        }).catch((error: any) => {
            return frappeErrorHandler(error)
        })
    }
    const SendApprovalToCreditLimit = () => {
        toast.promise(ApprovalDoc('Credit Limit Approval', {
            "invoice_ref": id,
            "company": company
        }),
            {
                error: (error: any) => {
                    return frappeErrorHandler(error)
                },
                success() {
                    keyInvalidator([approvalSwrKey as any, swrKey, CREDIT_LIMIT_APPROVAL_TAG.GET_LIST])
                    return "Your request has been sent to approval";
                }
            });
    }

    const actionByStatus = {
        0: [
            {
                text: isChanged ? 'Save' : 'Submit',
                onClick: isChanged ? formik.submitForm : () => {
                    showConfirmationDialog({
                        title: "Submit Sales Invoice",
                        description: "Are you sure you want to submit this sales invoice?",
                        onConfirm: submitHandler
                    })
                },
                buttonVariant: "default",
            },

            {
                text: "Delete",
                onClick: () => {
                    showConfirmationDialog({
                        title: "Delete Sales Invoice",
                        description: "Are you sure you want to delete this sales invoice?",
                        onConfirm: deleteHandler
                    })
                },
                buttonVariant: "destructive"
            },
        ],
        1: [
            {
                text: "Accounting Ledger",
                onClick: accountingLedgerDisclosure.onOpen,
                buttonVariant: "default"
            },
            {
                text: "Stock Ledger",
                onClick: stockLedgerDisclosure.onOpen,
                buttonVariant: "default"
            },
            {
                text: "Cancel",
                onClick: () => {
                    showConfirmationDialog({
                        title: "Cancel Sales Invoice",
                        description: "Are you sure you want to cancel this sales invoice?",
                        onConfirm: cancelHandler
                    })
                },
                buttonVariant: 'destructive'
            },
            {
                text: "Create Return",
                onClick: () => {
                    showConfirmationDialog({
                        title: "Sales Invoice Return",
                        description: "Are you sure you want to return this sales invoice?",
                        onConfirm: returnInvoiceHandler
                    })
                },
                buttonVariant: 'default',
                hide: ["Return", "Credit Note Issued"].includes(get(data, 'status'))
            },
            ...(get(data, 'status') == 'Paid' || get(data, 'outstanding_amount') == 0) ? [] : [
                {
                    text: "Create Payment Entry",
                    onClick: () => {
                        navigate(`/app/payment-entry/new?si=${id}`)
                    },
                    buttonVariant: 'default'
                }],

        ],
        2: [
            {
                text: "Delete",
                onClick: () => {
                    showConfirmationDialog({
                        title: "Delete Sales Invoice",
                        description: "Are you sure you want to delete this sales invoice?",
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
            text: "Send for approval",
            onClick: () => {
                showConfirmationDialog({
                    title: "Send request for approval",
                    description: "Are you sure you want to send this request to approval?",
                    onConfirm: SendApprovalToCreditLimit
                })
            },
            hide: !isCreditLimitExceed,
            buttonVariant: 'default',
            isDisabled: creatingApprovalDoc || hasCreditApproval
        },
        {
            text: "Make Payment on Account",
            onClick: disclosure.onOpen,
            hide: !hasOutstanding(),
            buttonVariant: 'default'
        },
        {
            text: "Print",
            onClick: printDisclosure.onOpen,
            buttonVariant: 'default'
        },
    ]

    return (
        <>
            <PageHeader formik={formik} enableBackButton isLoading={showLoading} title={id ? id : ''}
                subtitle="Sales Invoice"
                status={data && get(data, 'status')}
                statusColorSchema={get(docStatusColorSchemaV2, get(data, 'status'))}
                actions={pageActions} />

            <AccountingLedgerDialog
                disclosure={accountingLedgerDisclosure}
                docType="Sales Invoice"
                docName={id}
            />

            <StockLedgerDialog
                disclosure={stockLedgerDisclosure}
                docType="Sales Invoice"
                docName={id}
            />

            {/* <InvoicePrintingTemplateSelectorDialog disclosure={printDisclosure} /> */}
            <PrintTemplateSelector disclosure={printDisclosure} type="Sales Invoice" />

            <OutstandConfirmationDialog outstandAmount={get(data, 'outstanding_amount', 0).toFixed(2)}
                disclosure={disclosure} />

            <Modal className="w-[700px]" modalDialogTrigger={false} label={"Modal loading state"}
                isOpen={openAddItemModal}
                onOpen={setOpenAddItemModal} title={"Add New Item"}
                primaryAction={() => addItemFormik.submitForm()}>

                <div className="grid grid-cols-2 gap-3">
                    <FormSearchableDropdown
                        isDisabled={loading}
                        isRequired
                        label="Item"
                        name="item_code"
                        formik={addItemFormik}
                        method={COMMON.GET_ITEM_LIST_FOR_DD}
                        methodBody={{}}
                        swrConfig={{ revalidateIfStale: true }}
                        swrKey={SALES_INVOICE_TAG.ITEMS_DD} />

                    <FormInput type="number" min={0} label="Quantity" formik={addItemFormik} name="qty"
                        isRequired />

                    <FormInput isDisabled={isPricingRuleEnabled} type="number" min={0} label="Unit Price" formik={addItemFormik} name="price_list_rate"
                    />

                    <FormInput type="number" label="Discount Amount" formik={addItemFormik} name="discount_amount" />

                    <FormDropDown
                        swrKey={`item-warehouse-view-sales-invoice-${get(addItemFormik.values, 'item_code')}`}
                        isRequired methodBody={{ _id: get(addItemFormik.values, 'item_code') }}
                        swrConfig={{ revalidateIfStale: true }}
                        method={SALES_INVOICE.GET_ITEM_AVAILABLE_WAREHOUSES} label="Warehouse"
                        name="warehouse" formik={addItemFormik} />


                    {itemData?.item_group === "Fuel" && (
                        <FormDropDown
                            methodBody={{
                                warehouse: get(addItemFormik.values, 'warehouse')
                            }}
                            swrKey={`item-pump-view-sales-invoice-${get(addItemFormik.values, 'item_code')}-${get(addItemFormik.values, 'warehouse')}`}
                            label="Pump" formik={addItemFormik}
                            method={SALES_INVOICE.GET_PUMPS} name="custom_pump"
                            isRequired />
                    )}
                </div>
            </Modal>

            {creditApproval?.status === "Pending" ? (
                <MessageBox title="Credit Limit Approval Pending" type="warning">
                    <p>This invoice exceeds the customer's credit limit and is currently awaiting approval. Please wait for confirmation before proceeding.</p>
                </MessageBox>
            ) : creditApproval?.status === "Approved" ? (
                <MessageBox title="Credit Limit Approved" type="success">
                    <p>The credit limit approval has been granted for this invoice by <strong>{creditApproval?.approved}</strong>.</p>
                </MessageBox>
            ) : creditApproval?.status === "Rejected" ? (
                <MessageBox title="Credit Limit Approval Rejected" type="error">
                    <p>This invoice was rejected because it exceeds the customer's approved credit limit. </p>
                </MessageBox>
            ) : null}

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
                        <TupleCard isLoading={showLoading} title="Invoice Information">
                            <TupleCardLine title="Invoice Number" value={get(data, 'name')} />
                            <TupleCardLine type="link" onLinkClick={() => {
                                navigate(`/app/customer/${get(data, 'customer')}`)
                            }} title="Customer" value={get(data, 'customer')} />
                            <TupleCardLine title="Customer Ref." editableConfig={editableConfigs.custom_customer_reference}
                                value={get(formik.values, 'custom_customer_reference', '') || 'N/A'} />

                            <TupleCardLine title="Remarks" editableConfig={editableConfigs.remarks}
                                value={get(formik.values, 'remarks', '') || 'N/A'} />
                            <TupleCardLine title="Sales Person"
                                value={get(data, 'sales_partner', '') || 'N/A'} />
                            <TupleCardLine
                                title="Payment Included (Cash)"
                                value={BINARY_TEXT_MAPPER[`${get(formik.values, 'custom_with_payment', "0") || "0"}`]}
                                type="badge"
                                colorSchema={BINARY_COLOR_SCHEMA[get(formik.values, 'custom_with_payment', 0)]}
                                editableConfig={editableConfigs.custom_with_payment} />
                            {
                                get(data, 'custom_order_reference') && (<TupleCardLine type="link" onLinkClick={() => {
                                    navigate(`/app/sales-order/${get(data, 'custom_order_reference')}`)
                                }} title="Sales Order" value={get(data, 'custom_order_reference')} />)
                            }

                            <TupleCardLine title="Posting Date" editableConfig={editableConfigs.posting_date}
                                value={formik.values.posting_date} />
                            <TupleCardLine title="Posting Time"
                                editableConfig={editableConfigs.posting_time}
                                value={moment(formik.values.posting_time, 'HH:mm').format('hh:mm A')} />
                            <TupleCardLine title="Due Date"
                                editableConfig={editableConfigs.due_date} value={get(formik, 'values.due_date')} />
                            <TupleCardLine title="Grand Total"
                                value={currencyFormatter(get(data, 'grand_total', 0).toFixed(2))} />
                            <TupleCardLine title="Rounded Total"
                                value={currencyFormatter(get(data, 'rounded_total', 0).toFixed(2))} />
                            <TupleCardLine title="Outstanding Amount"
                                value={currencyFormatter(get(data, 'outstanding_amount', 0).toFixed(2))} />
                            {
                                data?.custom_vehicle && (
                                    <TupleCardLine type={get(data, 'custom_vehicle') ? 'link' : undefined} onLinkClick={() => {
                                        navigate(`/app/vehicle/${get(data, 'custom_vehicle')}`)
                                    }} title="Vehicle" value={get(data, 'custom_vehicle')} />)
                            }
                            {
                                Boolean(data?.is_return) && (
                                    <TupleCardLine type={get(data, 'is_return') ? 'link' : undefined} onLinkClick={() => {
                                        navigate(`/app/invoice/${get(data, 'return_against')}`)
                                    }} title="Return Against" value={get(data, 'return_against')} />
                                )
                            }

                            {/* <TupleCardLine type={get(data, 'custom_shift') ? 'link' : undefined} onLinkClick={() => {
                                navigate(`/app/shift/${get(data, 'custom_shift')}`)
                            }} title="Assigned Shift" value={get(data, 'custom_shift')} /> */}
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

                    {hasInvoiceTags ? (
                        <>
                            <Tag disabled={!isDraft} docType="Sales Invoice" id={id} />
                            <div className="mt-3"></div>
                        </>
                    ) : null}

                    <Panel actions={[{ text: 'Add Item', onClick: () => setOpenAddItemModal(true), isDisabled: !isEditable }]}
                        title="Items">
                        <ItemListDataTable
                            isEditable={isEditable}
                            isLoading={showLoading}
                            parentFormik={formik}
                            transactionDate={transactionDate}
                            customer={customer}
                            isPricingRuleEnabled={isPricingRuleEnabled}
                        />
                    </Panel>


                </TabsContent>
                <TabsContent value="payments" className="mt-3">
                    <div className="mt-3">
                        <Panel title="Payments">
                            <PaymentListDataTable />
                        </Panel>
                    </div>
                </TabsContent>

                <TabsContent value="connections" className="mt-3">
                    <div className="mt-3">
                        <Panel title="Connections">
                            <Connections docType={"Sales Invoice"} docName={id} />
                        </Panel>
                    </div>
                </TabsContent>

            </Tabs>

        </>
    )
}

export default ViewSalesInvoicePage



const WITH_PAYMENT_OPTIONS: Array<any> = [
    { label: "Yes", value: 1 },
    { label: "No", value: 0 }
]

const BINARY_COLOR_SCHEMA: any = {
    "0": "red",
    "1": "green"
}

const BINARY_TEXT_MAPPER: any = {
    "0": "No",
    "1": "Yes"
}
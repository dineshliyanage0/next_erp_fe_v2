import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import Modal from "@/components/common/modal/Modal";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import TupleCard from "@/components/common/tuple-card/TupleCard.tsx";
import TupleCardLine, {
    EditableTupleCardLineDropdownProps,
    EditableTupleCardLineTextProps
} from "@/components/common/tuple-card/TupleCardLine.tsx";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog";
import { useFormikX } from "@/components/hooks/useFormikX.tsx";
import useIsLoading from "@/components/hooks/useIsLoading.ts";
import { useObjChange } from "@/components/hooks/useObjChange";
import { getNumber, htmlSanitizer } from "@/components/libs/libs";
import PaymentListDataTable from "@/components/pages/invoice/components/PaymentListDataTable.tsx";
import ItemListDataTable from "@/components/pages/service-invoice/components/ItemListDataTable.tsx";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { COMMON, SALES_INVOICE, SALES_ORDER, SERVICE_INVOICE } from "@/consts/methods.consts";
import { docStatusColorSchema, docStatusColorSchemaV2, docStatusMapper } from "@/consts/schema.consts";
import { CUSTOMER_TAGS, DASHBOARD_TAGS, PUMPER_TAGS, SALES_INVOICE_TAG, SERVICE_INVOICE_TAGS } from "@/consts/tag.consts";
import { currencyFormatter, customeJsonParser, dateFormatter } from "@/utils/utils";
import { useLocalStorage } from "@uidotdev/usehooks";
import axios from "axios";
import { useFormik } from "formik";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { keyInvalidator, useFrappeDeleteDoc, useFrappeGetCall, useFrappeGetDoc, useFrappePostCall, useFrappeUpdateDoc } from "frappe-react-hooks";
import { cloneDeep, debounce, get, isEmpty, size, toInteger } from "lodash";
import moment from "moment";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";

const ViewServiceInvoicePage = () => {
    const [storeValue] = useLocalStorage('organization_details', '')
    const { id }: any = useParams()
    const [isPrinting, setIsPrinting] = useState<boolean>(false)
    const { showConfirmationDialog } = useConfirmationDialog();
    const [openAddItemModal, setOpenAddItemModal] = useState(false)

    const { call, loading } = useFrappePostCall(SALES_INVOICE.GET_ITEM_EXTRA_DETAILS);
    const { call: itemPriceCall } = useFrappePostCall(SALES_INVOICE.GET_ITEM_PRICE_WITH_PRICE_RULES);
    const { data: pricingRuleEnabled } = useFrappeGetCall(SALES_INVOICE.ENABLE_PRICE_RULE)

    const swrKey = SERVICE_INVOICE_TAGS.LIST + id
    const url = get(storeValue, 'url', '')
    const navigate = useNavigate();

    const { data: _data, isLoading } = useFrappeGetCall(
        SALES_INVOICE.GET,
        { id },
        swrKey,
        { keepPreviousData: true }
    )

    const data = get(_data, 'message')

    const isPricingRuleEnabled = get(pricingRuleEnabled, 'message', 0)

    const { deleteDoc, loading: deleting } = useFrappeDeleteDoc({ invalidateKeys: [SALES_INVOICE_TAG.LIST] })
    const {
        updateDoc,
        loading: updating
    } = useFrappeUpdateDoc({ invalidateKeys: [swrKey, SERVICE_INVOICE_TAGS.LIST, DASHBOARD_TAGS.NUMBER_CARD_VALUES] })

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
                        const serverMessages = get(error, '_server_messages', {})
                        const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                        const message = customeJsonParser(jsonParsedServerMessage, '')

                        keyInvalidator([swrKey])

                        return htmlSanitizer(message?.message || error.message || "An error occurred");
                    },
                    success() {
                        return "Service invoice updated successfully";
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
        }),
        onSubmit: async (values) => {

            const tableData = get(formik.values, 'items', [])

            if (get(values, "item_meta.is_stock_item", 0) && get(values, "warehouse", null) == null) {
                toast.warning("Please select a warehouse")
                return
            }

            try {
                const lineDetailsResponse = await call({
                    ...values,
                    customer: get(data, 'customer')
                })

                let lineDetails = get(lineDetailsResponse, 'message', {})

                if (lineDetails.item_group === "Fuel" && !get(values, 'custom_pump')) {
                    toast.warning("Please select a pump")
                    return
                }

                if (lineDetails.item_group == "Fuel" && get(values, 'custom_pump')) {
                    lineDetails = {
                        ...lineDetails,
                        custom_pump: get(values, 'custom_pump')
                    }
                }

                const newLines: any = cloneDeep([...tableData, {
                    ...lineDetails,
                    amount: get(lineDetails, 'line_total'),
                    idx: size(tableData) + 1,
                }])

                const updatedLineItems = newLines?.map((item: any) => {
                    const { price_list_rate, ...updatedValues } = item;
                    return isPricingRuleEnabled ? updatedValues : item;
                });

                formik.setFieldValue('items', updatedLineItems)

                setTimeout(() => {
                    formik.submitForm()
                }, 10)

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

    const showLoading = useIsLoading(deleting, updating, isLoading, loading)
    const isEditable = get(data, 'docstatus') == 0 ? true : false
    const formik = formikX.formik;
    const { isChanged, setInitialObj } = useObjChange(formik.values)
    const isStockItem = get(itemData, 'is_stock_item', 0)
    const isFuelItem = get(itemData, 'item_group', '') == 'Fuel'
    const hasServiceItemSelected = get(itemData, 'item_group') == 'Service'

    useEffect(() => {
        if (!isEmpty(itemData)) {
            addItemFormik.setFieldValue("item_meta", itemData)
        }
    }, [itemData])

    useEffect(() => {
        if (!isEmpty(data)) {
            const values = {
                posting_date: get(data, 'posting_date'),
                due_date: get(data, 'due_date'),
                discount_amount: data?.discount_amount,
                custom_customer_reference: get(data, 'custom_customer_reference'),
                posting_time: moment(get(data, 'posting_time'), "HH:mm:ss.SSSSSS").format('HH:mm'),
                items: get(data, 'items'),
                custom_current_odometer: get(data, 'custom_current_odometer'),
                custom_next_service_at: get(data, 'custom_next_service_at'),
                custom_with_payment: get(data, 'custom_with_payment'),
                remarks: get(data, 'remarks'),
            }
            formik.setValues(values)
            setInitialObj(values)
        }
    }, [data])

    useEffect(() => {
        addItemFormik.resetForm()
    }, [openAddItemModal])

    const print = () => {
        setIsPrinting(true)
        toast.promise(axios.post(`${url}/api/method/${SERVICE_INVOICE.PRINT}`, { id }, {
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

    const editableConfigs = {
        custom_customer_reference: {
            formikX,
            name: "custom_customer_reference",
            type: "input",
            editable: isEditable
        } as EditableTupleCardLineTextProps,
        custom_current_odometer: {
            formikX,
            name: "custom_current_odometer",
            type: "input",
            inputType: "number",
            editable: isEditable
        } as EditableTupleCardLineTextProps,
        custom_next_service_at: {
            formikX,
            name: "custom_next_service_at",
            type: "input",
            inputType: "number",
            editable: isEditable
        } as EditableTupleCardLineTextProps,
        posting_date: {
            formikX,
            name: "posting_date",
            type: "input",
            inputType: "date",
            editable: isEditable
        } as EditableTupleCardLineTextProps,
        posting_time: {
            formikX,
            name: "posting_time",
            type: "input",
            inputType: "time",
            editable: isEditable
        } as EditableTupleCardLineTextProps,
        due_date: {
            formikX,
            name: "due_date",
            type: "input",
            inputType: "date",
            editable: isEditable
        } as EditableTupleCardLineTextProps,
        custom_with_payment: {
            formikX,
            name: "custom_with_payment",
            type: "dropdown",
            options: WITH_PAYMENT_OPTIONS,
            editable: isEditable
        } as EditableTupleCardLineDropdownProps,
        remarks: {
            formikX,
            name: "remarks",
            type: "textarea",
        } as EditableTupleCardLineTextProps,
    }

    const submitHandler = () => {
        toast.promise(updateDoc('Sales Invoice', id, { "docstatus": 1 }), {
            loading: 'Submitting...',
            error: (error: any) => {
                const serverMessages = get(error, '_server_messages', {})
                const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                const message = customeJsonParser(jsonParsedServerMessage[0], '')

                return htmlSanitizer(message?.message || error.message || "An error occurred");
            },
            success() {
                return "Service Invoice has been submitted successfully.";
            },
            finally() {
                keyInvalidator([
                    swrKey,
                    `sales-invoice-payments${id}`,
                    SERVICE_INVOICE_TAGS.LIST,
                    DASHBOARD_TAGS.NUMBER_CARD_VALUES,
                    PUMPER_TAGS.PUMPER,
                    CUSTOMER_TAGS.VIEW
                ])
            },
        });

    }

    const cancelHandler = () => {
        toast.promise(updateDoc('Sales Invoice', id, { "docstatus": 2 }), {
            loading: 'Canceling...',
            error: (error: any) => {
                const serverMessages = get(error, '_server_messages', {})
                const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                const message = customeJsonParser(jsonParsedServerMessage[0], '')

                return htmlSanitizer(message?.message || error.message || "An error occurred");
            },
            success() {
                keyInvalidator([PUMPER_TAGS.PUMPER, CUSTOMER_TAGS.VIEW])
                return "Sales Invoice has been cancelled successfully.";
            },
            finally() {
                return
            },
        });

    }

    const deleteHandler = () => {
        toast.promise(deleteDoc('Sales Invoice', id,), {
            loading: 'Deleting...',
            error: (error: any) => {
                const serverMessages = get(error, '_server_messages', {})
                const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                const message = customeJsonParser(jsonParsedServerMessage[0], '')
                return message?.message || error.message || "An error occurred";
            },
            success() {
                keyInvalidator([swrKey, 'sales-invoice-payments' + id])
                navigate("/app/service-invoice", { replace: true })
                return "Sales Invoice has been deleted successfully.";
            },
        });
    }

    const actionByStatus = {
        0: [
            {
                text: isChanged ? 'Save' : 'Submit',
                onClick: isChanged ? formik.submitForm : () => {
                    showConfirmationDialog({
                        title: "Submit Service Invoice",
                        description: "Are you sure you want to submit this service invoice?",
                        onConfirm: submitHandler
                    })
                },
                buttonVariant: "default"
            },

            {
                text: "Delete",
                onClick: () => {
                    showConfirmationDialog({
                        title: "Delete Service Invoice",
                        description: "Are you sure you want to delete this service invoice?",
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
                        title: "Cancel Service Invoice",
                        description: "Are you sure you want to cancel this service invoice?",
                        onConfirm: cancelHandler
                    })
                },
                buttonVariant: 'destructive'
            },
            ...get(data, 'status') == 'Paid' ? [] : [
                {
                    text: "Create Payment Entry",
                    onClick: () => {
                        navigate(`/app/payment-entry/new?si=${id}`)
                    },
                    buttonVariant: 'default'
                }]
        ],
        2: [
            {
                text: "Delete",
                onClick: () => {
                    showConfirmationDialog({
                        title: "Delete Service Invoice",
                        description: "Are you sure you want to delete this service invoice?",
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
        }
    ]

    const transactionDate = get(data, 'posting_date')
    const customer = get(data, 'customer')

    const priceListRate = get(addItemFormik.values, 'price_list_rate')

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

    const setQtyByAmount = (a: any) => {
        const amount = getNumber(a);
        if (get(addItemFormik.values, 'price_list_rate')) {
            const qty = (amount / +get(addItemFormik.values, 'price_list_rate'))
            addItemFormik.setFieldValue('qty', qty <= 0 ? 0 : qty)
        }
        else {
            const price = selectedItemPrice ?? 1
            const qty = (amount / price)
            addItemFormik.setFieldValue('qty', qty <= 0 ? 0 : qty)
        }
    }

    useEffect(() => {
        if (addItemFormik.values.item_code && (addItemFormik.values.amount || addItemFormik.values.amount == 0)) {
            if (!selectedItemPrice && !get(addItemFormik, 'values.price_list_rate')) {
                toast.error("Quantity calculation based on the amount is not functioning because the item price is unavailable")
                return
            }

            setQtyByAmount(addItemFormik.values.amount)
        }
    }, [addItemFormik.values.amount, addItemFormik.values.price_list_rate])

    useEffect(() => {
        if (itemData?.item_group) {
            const itemGroup = get(itemData, "item_group", null)

            if (itemGroup == "Service") {
                addItemFormik.setFieldValue("qty", 1)
            }

        }
    }, [itemData?.item_group])

    useEffect(() => {
        if (get(formik.values, "custom_current_odometer") == 0 || get(formik.values, "custom_current_odometer")) {
            formik.setFieldValue("custom_next_service_at", getNumber(get(formik.values, "custom_current_odometer")) + 5000)
        }
    }, [get(formik.values, "custom_current_odometer")])

    return (
        <>
            <PageHeader formik={formik} enableBackButton isLoading={showLoading} title={id ? id : ''}
                subtitle="Service Invoice"
                status={data && get(data, 'status')}
                statusColorSchema={get(docStatusColorSchemaV2, get(data, 'status'))}
                actions={pageActions} />

            <Modal modalDialogTrigger={false} label={"Modal loading state"}
                isOpen={openAddItemModal}
                disablePrimaryButton={itemIsLoading}
                onOpen={setOpenAddItemModal} title={"Add New Item"}
                primaryAction={() => addItemFormik.submitForm()}>

                <div className="grid grid-cols-1 gap-3">
                    <FormSearchableDropdown
                        isDisabled={loading}
                        isRequired
                        label="Item"
                        name="item_code"
                        formik={addItemFormik}
                        method={COMMON.GET_ITEM_LIST_WITHOUT_FUEL_FOR_DD}
                        swrConfig={{ revalidateIfStale: true }}
                        methodBody={{
                            only_stock_items: false
                        }}
                        swrKey={SERVICE_INVOICE_TAGS.SERVICE_ITEM_LIST_DD} />

                    {isStockItem ? (
                        <FormDropDown
                            isRequired
                            swrKey={`item-warehouse-view-sales-invoice-${get(addItemFormik.values, 'item_code')}`}
                            methodBody={{ _id: get(addItemFormik.values, 'item_code') }}
                            swrConfig={{ revalidateIfStale: true }}
                            method={SALES_INVOICE.GET_ITEM_AVAILABLE_WAREHOUSES}
                            label="Warehouse"
                            name="warehouse"
                            formik={addItemFormik} />
                    ) : null}

                    {!hasServiceItemSelected && <FormInput type="number" min={0} label="Quantity" formik={addItemFormik} name="qty" isRequired />}

                    {isFuelItem && (
                        <FormDropDown label="Pump" formik={addItemFormik} method={SALES_ORDER.GET_PUMP_LIST}
                            name="custom_pump"
                            isRequired />
                    )}

                    <FormInput isDisabled={isPricingRuleEnabled} type="number" min={0} label="Rate" formik={addItemFormik} name="price_list_rate" isRequired />
                    {!hasServiceItemSelected && <FormInput type="number" min={0} label="Amount" formik={addItemFormik} name="amount" />}
                </div>
            </Modal>

            <div className="grid grid-cols-2 gap-3">
                <TupleCard isLoading={showLoading} title="Invoice Information">
                    <TupleCardLine title="Invoice Number" value={get(data, 'name')} />

                    <TupleCardLine
                        type="link"
                        onLinkClick={() => { navigate(`/app/customer/${get(data, 'customer')}`) }}
                        title="Customer"
                        value={get(data, 'customer')} />

                    <TupleCardLine
                        title="Customer Ref."
                        editableConfig={editableConfigs.custom_customer_reference}
                        value={get(formik.values, "custom_customer_reference", 'N/A') || 'N/A'} />

                    {
                        get(data, 'custom_order_reference') && (<TupleCardLine type="link" onLinkClick={() => {
                            navigate(`/app/sales-order/${get(data, 'custom_order_reference')}`)
                        }} title="Sales Order" value={get(data, 'custom_order_reference')} />)
                    }

                    <TupleCardLine
                        title="Posting Date"
                        editableConfig={editableConfigs.posting_date}
                        value={formik.values.posting_date} />

                    <TupleCardLine
                        title="Posting Time"
                        editableConfig={editableConfigs.posting_time}
                        value={moment(formik.values.posting_time, 'HH:mm').format('hh:mm A')} />

                    <TupleCardLine
                        title="Due Date"
                        value={formik.values.due_date} />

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

                    <TupleCardLine
                        title="Current Odometer"
                        value={get(formik.values, 'custom_current_odometer', 'N/A') || 'N/A'}
                        editableConfig={editableConfigs.custom_current_odometer} />

                    <TupleCardLine
                        title="Next Service at"
                        value={get(formik.values, 'custom_next_service_at', 'N/A') || 'N/A'}
                        editableConfig={editableConfigs.custom_next_service_at} />

                    <TupleCardLine
                        title="Payment Included (Cash)"
                        value={BINARY_TEXT_MAPPER[`${get(formik.values, 'custom_with_payment', "0") || "0"}`]}
                        type="badge"
                        colorSchema={BINARY_COLOR_SCHEMA[get(formik.values, 'custom_with_payment', 0)]}
                        editableConfig={editableConfigs.custom_with_payment} />

                    <TupleCardLine editableConfig={editableConfigs.remarks} title="Remarks" value={formik.values.remarks} />
                </TupleCard >

                <TupleCard isLoading={showLoading} title="General Information">
                    <TupleCardLine type="badge" colorSchema={get(docStatusColorSchema, get(data, 'docstatus'))}
                        title="Document Status" value={get(docStatusMapper, get(data, 'docstatus'))} />
                    <TupleCardLine title="Created On" value={dateFormatter(get(data, 'creation'))} />
                    <TupleCardLine title="Modified On" value={dateFormatter(get(data, 'modified'))} />
                    <TupleCardLine title="Owner" value={get(data, 'owner')} />
                    <TupleCardLine title="Modified By" value={get(data, 'modified_by')} />
                </TupleCard>
            </div >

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

            {!showLoading && <ServiceCostComponents isEditable={isEditable} />}

            <div className="mt-3">
                <Panel title="Payments">
                    <PaymentListDataTable />
                </Panel>
            </div>
        </>
    )
}

export default ViewServiceInvoicePage

const ServiceCostComponents = ({ isEditable }: { isEditable: boolean }) => {
    const { id } = useParams()

    const swrKey = SERVICE_INVOICE_TAGS.GET_SERVICE_COST_COMPONENTS + id

    const { data, isLoading, isValidating } = useFrappeGetCall(
        SERVICE_INVOICE.GET_SERVICE_COST_COMPONENTS,
        { name: id },
        swrKey,
        { keepPreviousData: true }
    )

    const ccData: ICostComponent[] = get(data, 'message', []) || []
    const ccMarkup = ccData.map((cc: ICostComponent, index: number) => <CostComponent isListLoading={isLoading || isValidating} key={index} cc={cc} isEditable={isEditable} />)

    if (isEmpty(ccData)) {
        return null
    }

    return (
        <div>
            <div className="mt-3"></div>

            <Panel title="Service Items">
                <div className="grid grid-cols-2">
                    {ccMarkup}
                </div>
            </Panel>
        </div>
    )
}

export interface ICostComponent {
    name: string
    title: string
    price: number
    checked: number
    top_up: number
    replaced: number
    attention_needed: number
}

interface CostComponentProps {
    cc: ICostComponent
    isEditable: boolean,
    isListLoading: boolean
}

const CostComponent = ({ cc, isListLoading, isEditable }: CostComponentProps) => {
    const { id } = useParams()

    const [checked, setChecked] = useState(false)
    const [replaced, setReplaced] = useState(false)
    const [topUp, setTopUp] = useState(false)
    const [attentionNeeded, setAttentionNeeded] = useState(false)
    const [show, setShow] = useState(false)
    const [showMeta, setShowMeta] = useState(false)

    const { call, loading } = useFrappePostCall(SERVICE_INVOICE.UPDATE_COST_COPMONENT)

    const swrKey = SERVICE_INVOICE_TAGS.GET_SERVICE_COST_COMPONENTS + id
    const invoiceSwr = SERVICE_INVOICE_TAGS.LIST + id
    const isComDisabled = (isListLoading || loading || !isEditable)

    const payload = {
        "invoice_name": id,
        "cost_component_name": cc.name,
        "checked": toInteger(cc.checked),
        "replaced": toInteger(cc.replaced),
        "top_up": toInteger(cc.top_up),
        "attention_needed": toInteger(cc.attention_needed)
    }

    useEffect(() => {
        setChecked(Boolean(cc.checked))
        setReplaced(Boolean(cc.replaced))
        setTopUp(Boolean(cc.top_up))
        setAttentionNeeded(Boolean(cc.attention_needed))
    }, [cc])

    const onChange = async (e: boolean, action: string) => {
        switch (action) {
            case "checked":
                setChecked(Boolean(e))
                setShowMeta(true)

                if (!Boolean(e)) {
                    setShowMeta(false)
                    await call({ ...payload, checked: Boolean(e), price: formik.values.price })
                    keyInvalidator([swrKey, invoiceSwr])
                }
                break

            case "replaced":
                setReplaced(Boolean(e))
                setShowMeta(true)

                if (!Boolean(e)) {
                    setShowMeta(false)
                    await call({ ...payload, replaced: Boolean(e), price: formik.values.price })
                    keyInvalidator([swrKey, invoiceSwr])
                }
                break

            case "top_up":
                setTopUp(Boolean(e))
                setShowMeta(true)

                if (!Boolean(e)) {
                    setShowMeta(false)
                    await call({ ...payload, top_up: Boolean(e), price: formik.values.price })
                    keyInvalidator([swrKey, invoiceSwr])
                }
                break

            case "attention_needed":
                setAttentionNeeded(Boolean(e))
                setShowMeta(true)

                if (!Boolean(e)) {
                    setShowMeta(false)
                    await call({ ...payload, attention_needed: Boolean(e), price: formik.values.price })
                    keyInvalidator([swrKey, invoiceSwr])
                }
                break
        }
    }

    const formik = useFormik({
        initialValues: {
            price: cc.price
        },
        validationSchema: Yup.object({
            price: Yup.number().min(0).required("Price is required").typeError('Enter only numbers')
        }),
        onSubmit: async () => {
            await call({ ...payload, attention_needed: attentionNeeded, checked, replaced, top_up: topUp, price: formik.values.price })
            keyInvalidator([swrKey, invoiceSwr])
            setShow(false)
            setShowMeta(false)
            formik.resetForm()
        }
    })

    const onCancel = () => {
        keyInvalidator([swrKey, invoiceSwr])
        setShow(false)
        formik.resetForm()
        setShowMeta(false)
    }

    return (
        <div className="flex justify-between items-center border-r border-gray-200 px-8 pb-3 odd:ps-0 even:pr-0 even:border-none">
            <p>{cc.title}</p>

            <Popover open={show && showMeta} onOpenChange={setShow}>
                <div className="flex gap-5 items-center">
                    <div className="flex items-center space-x-2">
                        <PopoverTrigger asChild>
                            <div className="flex items-center gap-2">
                                <Checkbox
                                    id={`${cc.name}-checked`}
                                    disabled={isComDisabled}
                                    onCheckedChange={(s: any) => onChange(s, "checked")}
                                    checked={checked} />
                            </div>
                        </PopoverTrigger>
                        <label
                            htmlFor={`${cc.name}-checked`}
                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                            CH
                        </label>
                    </div>

                    <div className="flex items-center space-x-2">
                        <PopoverTrigger asChild>
                            <div className="flex items-center gap-2">
                                <Checkbox
                                    checked={replaced}
                                    disabled={isComDisabled}
                                    onCheckedChange={(s: any) => onChange(s, "replaced")}
                                    id={`${cc.name}-replaced`} />
                            </div>
                        </PopoverTrigger>
                        <label
                            htmlFor={`${cc.name}-replaced`}
                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                            R/P
                        </label>
                    </div>

                    <div className="flex items-center space-x-2">
                        <PopoverTrigger asChild>
                            <div className="flex items-center gap-2">
                                <Checkbox
                                    checked={topUp}
                                    disabled={isComDisabled}
                                    onCheckedChange={(s: any) => onChange(s, "top_up")}
                                    id={`${cc.name}-top_up`} />
                            </div>
                        </PopoverTrigger>
                        <label
                            htmlFor={`${cc.name}-top_up`}
                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                            TP
                        </label>
                    </div>

                    <div className="flex items-center space-x-2">
                        <PopoverTrigger asChild>
                            <div className="flex items-center gap-2">
                                <Checkbox
                                    checked={attentionNeeded}
                                    disabled={isComDisabled}
                                    onCheckedChange={(s: any) => onChange(s, "attention_needed")}
                                    id={`${cc.name}-attention_needed`} />
                            </div>
                        </PopoverTrigger>
                        <label
                            htmlFor={`${cc.name}-attention_needed`}
                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                            ATN
                        </label>
                    </div>
                </div>

                <PopoverContent side='bottom' align="center" className="w-80 p-3 anim-opacity">
                    <FormInput type="number" formik={formik} name="price" />

                    <div className='w-full flex justify-end mt-3'>
                        <div className='flex items-center gap-2'>
                            <Button colorSchema='red' className='h-7' onClick={onCancel} variant={"destructive"}
                                size={"sm"}>Cancel</Button>
                            <Button onClick={formik.submitForm} colorSchema='green' className='h-7' variant={"secondary"}
                                size={"sm"}>Save</Button>
                        </div>
                    </div>
                </PopoverContent>
            </Popover>
        </div>
    )
}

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
import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import Modal from "@/components/common/modal/Modal";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import TupleCard from "@/components/common/tuple-card/TupleCard.tsx";
import TupleCardLine, { EditableTupleCardLineDateProps, EditableTupleCardLineTextProps } from "@/components/common/tuple-card/TupleCardLine.tsx";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog.tsx";
import useDisclosure from "@/components/hooks/useDisclosure";
import { useFormikX } from "@/components/hooks/useFormikX.tsx";
import { useObjChange } from "@/components/hooks/useObjChange.ts";
import { useTabs } from "@/components/hooks/useTabs";
import { htmlSanitizer } from "@/components/libs/libs";
import ItemListDataTable from "@/components/pages/purchase-receipt/components/ItemListDataTable.tsx";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { COMMON, COMMON_METHODS, PURCHASE_ORDER, PURCHASE_RECEIPT, STOCK_TRANSFER } from "@/consts/methods.consts";
import { docStatusColorSchema, docStatusColorSchemaV2, docStatusMapper, trueFalseTypoMapper, UOM, yesNoColorSchemaV2 } from "@/consts/schema.consts.ts";
import { ASSESTS_TAG, PURCHASE_INVOICE_TAGS, PURCHASE_ORDER_TAGS, PURCHASE_RECEIPT_TAGS } from "@/consts/tag.consts.ts";
import { currencyFormatter, dateFormatter, stringIsEmpty } from "@/utils/utils.ts";
import { useLocalStorage } from "@uidotdev/usehooks";
import axios from "axios";
import { useFormik } from "formik";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import {
    keyInvalidator,
    useFrappeDeleteDoc,
    useFrappeGetCall,
    useFrappePostCall,
    useFrappeUpdateDoc
} from "frappe-react-hooks";
import { get, isArray, isEmpty } from "lodash";
import moment from "moment";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";
import AccountingLedgerDialog from "../ledger/AccountingLedgerDialog";
import StockLedgerDialog from "../ledger/StockLedgerDialog";
import Connections from "../purchase-order/connections/Connections";
import TaxAndChargeTable from "./components/TaxAndChargeTable";

const PurchaseReceiptPage = () => {
    const { id }: any = useParams()
    const tabProps = useTabs("general")

    const accountingLedgerDisclosure = useDisclosure()
    const stockLedgerDisclosure = useDisclosure()

    const swrKey = PURCHASE_RECEIPT_TAGS.VIEW + id
    const [openAddItemModal, setOpenAddItemModal] = useState(false)
    const navigate = useNavigate();
    const [isPrinting, setIsPrinting] = useState<boolean>(false)
    const [storeValue] = useLocalStorage('organization_details', '')
    const url = get(storeValue, 'url', '')

    const { showConfirmationDialog } = useConfirmationDialog()

    const { data: _data, isLoading } = useFrappeGetCall(PURCHASE_RECEIPT.GET, { id }, id ? swrKey : null)
    const { updateDoc, loading } = useFrappeUpdateDoc({ invalidateKeys: [swrKey, PURCHASE_RECEIPT_TAGS.LIST] })
    const { call } = useFrappePostCall(PURCHASE_ORDER.GET_ITEM_LINE_DETAILS);
    const { call: createPI, loading: generatingPI } = useFrappePostCall(PURCHASE_RECEIPT.CREATE_PI)

    const { call: printGRNCall, loading: printLoading } = useFrappePostCall(PURCHASE_RECEIPT.PRINT_GRN);
    const { deleteDoc, loading: deleting } = useFrappeDeleteDoc({ invalidateKeys: [PURCHASE_RECEIPT_TAGS.LIST] });
    const data = get(_data, 'message')

    const isEditable = get(data, 'docstatus') == 0 ? true : false
    const docstatus = get(data, 'docstatus', 0) || 0
    const loadingState = isLoading || loading || printLoading || deleting

    const formikX = useFormikX({
        initialValues: {
            supplier_ref: "",
            posting_date: "",
        },
        validationSchema: Yup.object({
            posting_date: Yup.string().required("Posting date is required"),
            posting_time: Yup.string().required("Posting time is required"),
        }),
        onSubmit() {
        }
    })

    const formik = formikX.formik;

    const addItemFormik = useFormik({
        initialValues: {
            uom: "Nos"
        } as any,
        validationSchema: Yup.object({
            item_code: Yup.string().required("Item is required"),
            qty: Yup.number().required("Quantity is required").typeError('only numbers are allowed'),
            custom_discount_amount_q: Yup.number()
                .typeError('Discount must be a number')
                .min(0, 'Discount cannot be negative')
                .nullable(),
            custom_discount_amount_p: Yup.number()
                .typeError('Discount must be a number')
                .min(0, 'Discount cannot be negative')
                .nullable(),
        }),
        onSubmit: async (values) => {
            const tableData = get(formik.values, 'items', [])

            const purchase_order_ref = tableData?.find((obj: any) =>
                obj.purchase_order && obj.purchase_order.trim() !== "" && obj.item_code == values?.item_code
            )

            const purchase_order = purchase_order_ref?.purchase_order
            const purchase_order_item = purchase_order_ref?.purchase_order_item

            let newValues = {
                ...values
            }

            if (purchase_order_ref && purchase_order_item) {
                newValues["purchase_order"] = purchase_order
                newValues["purchase_order_item"] = purchase_order_item
            }

            try {
                toast.promise(updateDoc("Purchase Receipt", id, {
                    items: [
                        ...tableData, {
                            ...newValues,
                        }
                    ]
                }), {
                    loading: "Saving...",
                    error: (error: any) => {
                        let err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                        if (isArray(err_msg?.message)) {
                            err_msg.message = err_msg?.message?.map((msg: string) => htmlSanitizer(msg)).join(', ')
                        }
                        return htmlSanitizer(err_msg?.message || "An error occurred");
                    },
                    success() {
                        keyInvalidator([swrKey])
                        addItemFormik.resetForm()
                        setOpenAddItemModal(false)

                        return 'Purchase Receipt has been updated';
                    }
                });

            } catch (error: any) {
                toast.error('something went wrong')
                throw error
            }
        }
    });

    const editableConfigs = {
        posting_date: {
            formikX,
            name: "posting_date",
            editable: !data?.docstatus,
            type: "date",
        } as EditableTupleCardLineDateProps,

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
            inputType: 'text',
            editable: isEditable
        } as EditableTupleCardLineTextProps,

        transporter_name: {
            formikX,
            name: "transporter_name",
            type: "input",
            inputType: 'text',
            editable: isEditable
        } as EditableTupleCardLineTextProps,

        lr_no: {
            formikX,
            name: "lr_no",
            type: "input",
            inputType: 'text',
            editable: isEditable
        } as EditableTupleCardLineTextProps,
    }

    useEffect(() => {
        if (get(addItemFormik.values, 'item_code')) {
            call({
                item_code: get(addItemFormik.values, 'item_code'),
                qty: 1,
                transaction_date: get(formik.values, 'posting_date'),
            }).then((res: any) => {
                addItemFormik.setFieldValue("price_list_rate", get(res, 'message.price_list_rate'))
            })
        }
    }, [JSON.stringify(get(addItemFormik.values, 'item_code'))])

    const onUpdateDoc = (value: any, successMsg: string) => {
        if (id) {

            toast.promise(updateDoc("Purchase Receipt", id, value), {
                loading: "Updating...",
                error: (error: any) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success(_response) {
                    keyInvalidator([PURCHASE_ORDER_TAGS.VIEW, PURCHASE_ORDER_TAGS.PURCHASE_RECEIPT_LIST, ASSESTS_TAG.LIST, ASSESTS_TAG.VIEW])
                    return successMsg;
                }
            });
        } else {
            toast.error("The document id cannot be found")
        }
    }

    const onSaveHandler = (payload: any = {}) => showConfirmationDialog({
        onConfirm: () => {
            const { posting_date, discount_amount, ...rest } = formik.values

            if (!isEmpty(payload)) {
                onUpdateDoc({
                    ...rest,
                    discount_amount: +payload.discount_amount || 0,
                    posting_date: moment(posting_date).format('YYYY-MM-DD'),
                    set_posting_time: 1,
                    custom_discount_breakup: payload.custom_discount_breakup
                }, "Purchase receipt has been updated successfully")

                return
            }

            onUpdateDoc({
                ...rest,
                discount_amount: +discount_amount,
                posting_date: moment(posting_date).format('YYYY-MM-DD'),
                set_posting_time: 1,
            }, "Purchase receipt has been updated successfully")
        },
        description: "Are you sure, You want to update this document?"
    })

    const onSubmitHandler = () => showConfirmationDialog({
        onConfirm: () => onUpdateDoc({ docstatus: 1 }, "Document submitted successfully"),
        description: <p>Please confirm the <span className="text-red-500">posting date and posting time </span>
            before submitting. Are you sure you want to submit this document?</p>
    })

    const onCancelHandler = () => showConfirmationDialog({
        onConfirm: () => onUpdateDoc({ docstatus: 2 }, "Document canceled successfully"),
        description: `Are you sure!, Permanently cancel ${id}`
    })

    const onDeleteHandler = () => showConfirmationDialog({
        onConfirm: () => {
            if (id) {
                toast.promise(deleteDoc("Purchase Receipt", id), {
                    loading: "Deleting...",
                    error: (error: any) => {
                        const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                        return htmlSanitizer(err_msg?.message || "An error occurred");
                    },
                    success(_response) {
                        keyInvalidator([PURCHASE_ORDER_TAGS.PURCHASE_RECEIPT_LIST, PURCHASE_RECEIPT_TAGS.LIST])
                        navigate('/app/purchase-receipt')
                        return 'Purchase receipt has been deleted';
                    },
                });
            } else {
                toast.error("The document id cannot be found")
            }

        },
        description: `Are you sure!, Permanently delete ${id}`
    })

    const generatePurchaseInvoice = () => showConfirmationDialog({
        onConfirm: () => {
            toast.promise(createPI({ name: id }), {
                error: (error: Error) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success(response) {
                    keyInvalidator([
                        swrKey,
                        PURCHASE_ORDER_TAGS.PURCHASE_RECEIPT_LIST + id,
                        PURCHASE_RECEIPT_TAGS.LIST,
                        PURCHASE_RECEIPT_TAGS.VIEW,
                        PURCHASE_ORDER_TAGS.VIEW,
                        PURCHASE_ORDER_TAGS.LIST,
                        PURCHASE_INVOICE_TAGS.LIST]
                    )
                    navigate(`/app/purchase-invoice/${get(response, 'message.name')}`)
                    return "Purchase Invoice generation successfully";
                }
            });
        },
        description: "Are you sure, You want to generate purchase receipt?"
    })

    const printGRN = () => {
        printGRNCall({
            _id: id
        }).then((res: any) => {
            const printWindow: any = window.open('', '_blank');
            printWindow.document.write(res.message);
        })
    }

    const { isChanged, setInitialObj } = useObjChange(formik.values)

    useEffect(() => {
        const values = {
            posting_date: data?.posting_date,
            posting_time: moment(get(data, 'posting_time'), "HH:mm:ss.SSSSSS").format('HH:mm'),
            custom_tax_included_in_basic_rate: (get(data, 'custom_tax_included_in_basic_rate')),
            discount_amount: data?.discount_amount,
            custom_is_tax_invoice: get(data, 'custom_is_tax_invoice'),
            custom_customer_reference: data?.custom_customer_reference,
            remarks: data?.remarks,
            name: data?.name,
            items: get(data, 'items'),
            transporter_name: get(data, 'transporter_name', 'N/A'),
            lr_no: get(data, 'lr_no', 'N/A'),
            custom_discount_breakup: get(data, 'custom_discount_breakup', []) || [],
            grand_total: get(data, 'grand_total', 0),
            total: get(data, 'total', 0),
            net_total: get(data, 'net_total', 0),
            total_taxes_and_charges: get(data, 'total_taxes_and_charges', 0),
        }
        formik.setValues(values)
        setInitialObj(values)
    }, [JSON.stringify(data)])

    const print = () => {
        setIsPrinting(true)
        toast.promise(axios.post(`${url}/api/method/${PURCHASE_RECEIPT.PRINT}`, { id }, {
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

    const commonActions = [
        {
            text: "Accounting Ledger",
            onClick: accountingLedgerDisclosure.onOpen,
            buttonVariant: "default"
        },
        {
            text: "Stock Ledger",
            onClick: stockLedgerDisclosure.onOpen,
            buttonVariant: "default"
        }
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
                onClick: () => onDeleteHandler(),
                buttonVariant: "destructive"
            },
        ],
        1: data?.status === "Completed" ? [
            {
                text: "Cancel",
                onClick: () => onCancelHandler(),
                buttonVariant: "destructive"
            },
            {
                text: "Print Purchase Receipt",
                onClick: print,
                buttonVariant: 'default',
                isDisabled: isPrinting
            },
            ...commonActions
        ] : [
            {
                text: "Cancel",
                onClick: () => onCancelHandler(),
                buttonVariant: "destructive"
            },
            {
                text: "Create Purchase Invoice",
                onClick: () => generatePurchaseInvoice(),
                buttonVariant: "default"
            },
            {
                text: "Print Purchase Receipt",
                onClick: print,
                buttonVariant: 'default',
                isDisabled: isPrinting
            },
            ...commonActions
        ],


        2: []
    }

    const pageActions: PageHeaderActions = [
        ...get(actionByStatus, get(data, 'docstatus'), []),
    ]

    return (
        <>
            <PageHeader formik={formik} enableBackButton isLoading={loadingState || generatingPI} title={id ?? ""} subtitle="Purchase Receipt"
                actions={pageActions} />

            <AccountingLedgerDialog
                disclosure={accountingLedgerDisclosure}
                docType="Purchase Receipt"
                docName={id}
            />

            <StockLedgerDialog
                disclosure={stockLedgerDisclosure}
                docType="Purchase Receipt"
                docName={id}
            />

            <Tabs {...tabProps}>
                <Panel>
                    <TabsList>
                        <TabsTrigger value="general">
                            General Information
                        </TabsTrigger>
                        <TabsTrigger value="connections">
                            Connections
                        </TabsTrigger>
                    </TabsList>
                </Panel>

                <TabsContent value="general" className="mt-3">
                    <div className="grid grid-cols-2 gap-3 h-full">
                        <div className="flex flex-col h-full min-h-0">
                            <TupleCard className="flex-1" isLoading={loadingState || generatingPI} title="Receipt Information">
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
                                    value={get(data, 'supplier_name')}
                                />

                                <TupleCardLine
                                    title="Supplier Reference"
                                    editableConfig={editableConfigs.custom_customer_reference}
                                    value={stringIsEmpty(formik.values.custom_customer_reference)}
                                />

                                <TupleCardLine
                                    title="Remarks"
                                    value={stringIsEmpty(formik.values.remarks)}
                                />

                                <TupleCardLine
                                    title="Posting Date"
                                    editableConfig={editableConfigs.posting_date}
                                    value={formik.values.posting_date}
                                />

                                <TupleCardLine
                                    title="Posting Time"
                                    editableConfig={editableConfigs.posting_time}
                                    value={moment(formik.values.posting_time, 'HH:mm').format('hh:mm A')}
                                />

                                <TupleCardLine
                                    title="Grand Total"
                                    value={currencyFormatter(get(data, 'grand_total', 0).toFixed(2))}
                                />

                                <TupleCardLine
                                    type="badge"
                                    colorSchema={docStatusColorSchemaV2[data?.status]} title="Status" value={data?.status}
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
                        </div>
                        <div className="flex flex-col h-full min-h-0">
                            <TupleCard className="flex-1" isLoading={loadingState || generatingPI} title="Document Information">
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

                            <TupleCard isLoading={loadingState} title="Transporter Information">
                                <TupleCardLine
                                    editableConfig={editableConfigs.transporter_name}
                                    title="Transporter Name"
                                    value={stringIsEmpty(formik.values?.transporter_name)}
                                />

                                <TupleCardLine
                                    editableConfig={editableConfigs.lr_no}
                                    title="Vehicle Number"
                                    value={stringIsEmpty(formik.values?.lr_no)}
                                />

                            </TupleCard>
                        </div>
                    </div>

                    <Panel
                        actions={[{
                            text: 'Add Item',
                            onClick: () => setOpenAddItemModal(true),
                            isDisabled: !isEditable,
                        }]} title="Items"
                    >
                        <ItemListDataTable onSave={onSaveHandler} docstatus={docstatus || 0} isEditable={!data?.docstatus} parentFormik={formik} />

                        <Modal className={'max-w-[600px]'} modalDialogTrigger={false} label={"Add Item"}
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
                                    method={COMMON.GET_ITEM_LIST_FOR_PURCHASE_DD}
                                    swrConfig={{ revalidateIfStale: true }}
                                    methodBody={{}}
                                    swrKey={PURCHASE_ORDER_TAGS.PURCHASE_ORDER_ITEM_DD} />

                                <FormInput type="number" min={0} label="Quantity" formik={addItemFormik} name="qty" isRequired />
                                <FormDropDown method={COMMON_METHODS.GET_UOM_DD} swrConfig={{ revalidateIfStale: true }} label="UOM" formik={addItemFormik} name="uom" />
                                <FormInput type="number" min={0} label="Rate" formik={addItemFormik} name="price_list_rate" />
                                <FormDropDown
                                    method={PURCHASE_RECEIPT.GET_WAREHOUSE_LIST_DD}
                                    methodBody={{ "item_code": get(addItemFormik, 'values.item_code') }}
                                    label="Warehouse" name="warehouse"
                                    formik={addItemFormik}
                                    swrConfig={{ revalidateIfStale: true }}
                                    swrKey={"item-warehouse-list-dd-pi-view-" + get(addItemFormik, 'values.item_code')}
                                />

                                <FormInput type="number" label="Discount Amount (Q)" formik={addItemFormik} name="custom_discount_amount_q" />
                                <FormInput type="number" label="Discount Percentage (P)" formik={addItemFormik} name="custom_discount_percentage_p" />
                            </div>
                        </Modal>
                    </Panel>
                    <div className="mt-3">
                        <Panel title="Taxes">
                            <TaxAndChargeTable data={get(data, 'taxes', [])} />
                        </Panel>
                    </div>
                </TabsContent>

                <TabsContent value="connections" className="mt-3">
                    <div className="mt-3">
                        <Panel title="Connections">
                            <Connections docType={"Purchase Receipt"} docName={id} />
                        </Panel>
                    </div>
                </TabsContent>
            </Tabs>

        </>
    )
}

export default PurchaseReceiptPage;
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import TupleCard from "@/components/common/tuple-card/TupleCard.tsx";
import TupleCardLine, {
    EditableTupleCardLineDateProps,
    EditableTupleCardLineTextProps
} from "@/components/common/tuple-card/TupleCardLine.tsx";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog.tsx";
import { useFormikX } from "@/components/hooks/useFormikX.tsx";
import useIsLoading from "@/components/hooks/useIsLoading.ts";
import { useObjChange } from "@/components/hooks/useObjChange.ts";
import ItemListDataTable from "@/components/pages/sales-order/components/ItemListDataTable.tsx";
import SalesInvoicesListDataTable from "@/components/pages/sales-order/components/SalesInvoicesListDataTable.tsx";
import { COMMON, SALES_ORDER } from "@/consts/methods.consts.ts";
import { docStatusColorSchema, docStatusColorSchemaV2, docStatusMapper } from "@/consts/schema.consts";
import { SALES_ORDER_TAGS } from "@/consts/tag.consts.ts";
import { currencyFormatter, customeJsonParser, dateFormatter, frappeErrorHandlerV2, stringIsEmpty, truncateToTwoDecimals } from "@/utils/utils.ts";
import { useLocalStorage } from "@uidotdev/usehooks";
import axios from "axios";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import {
    keyInvalidator,
    useFrappeCreateDoc,
    useFrappeDeleteDoc,
    useFrappeGetCall,
    useFrappePostCall,
    useFrappeUpdateDoc
} from "frappe-react-hooks";
import _, { get } from "lodash";
import moment from "moment";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";
import ViewAddItemModal from "./components/ViewAddItemModal";
import useDisclosure from "@/components/hooks/useDisclosure";
import PrintTemplateSelector from "@/components/common/print-template-selector/PrintTemplateSelector";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTabs } from "@/components/hooks/useTabs";
import Connections from "../purchase-order/connections/Connections";

const ViewSalesOrderPage = () => {
    const { id } = useParams()
    const swrKey: string = SALES_ORDER_TAGS.SALES_ORDER_VIEW + id
    const navigate = useNavigate()
    const [isPrinting, setIsPrinting] = useState<boolean>(false)
    const [openAddItemModal, setOpenAddItemModal] = useState(false)
    const printDisclosure = useDisclosure()
    const tabProps = useTabs("general")

    const [storeValue] = useLocalStorage('organization_details', '')
    const url = get(storeValue, 'url', '')
    // const url = 'http://127.0.0.1:8000'

    const { showConfirmationDialog } = useConfirmationDialog()

    const [_isInvoice, setIsInvoice] = useState<boolean>(false)

    const { data: _data, isLoading } = useFrappeGetCall(SALES_ORDER.GET, { id }, id ? swrKey : null)
    const { updateDoc, loading } = useFrappeUpdateDoc({ invalidateKeys: [swrKey, SALES_ORDER_TAGS.SALES_ORDER_LIST] })
    const { deleteDoc, loading: deleting } = useFrappeDeleteDoc({ invalidateKeys: [SALES_ORDER_TAGS.SALES_ORDER_LIST] })
    const { call, loading: mapping } = useFrappePostCall(SALES_ORDER.MAKE_MAPPED_DOC)
    const { call: getDeliveryNoteModal, loading: gettingDeliveryNoteModal } = useFrappePostCall(COMMON.MAKE_MAPPED_DOC)
    const {
        createDoc,
        loading: generating
    } = useFrappeCreateDoc({ invalidateKeys: [`${SALES_ORDER_TAGS.SALES_INVOICE_LIST + id}`] })

    const loadingState = useIsLoading(isLoading, loading, generating, mapping, deleting, gettingDeliveryNoteModal)
    const data = _.get(_data, 'message')
    const docstatus = _.get(data, "docstatus")
    const canCreateSi = _.get(data, "can_create_si")
    const canCreateDeliveryDoc = _.get(data, "can_create_delivery_doc")
    const enableTemplateSelector = _.get(data, 'enable_template_selector', 0)

    const formikX = useFormikX({
        initialValues: {
            custom_customer_reference: "",
            custom_remarks: "",
            transaction_date: "",
        },
        validationSchema: Yup.object({}),
        onSubmit() {
        }
    })

    const formik = formikX.formik;

    const editableConfigs = {
        custom_customer_reference: {
            formikX,
            name: "custom_customer_reference",
            editable: !data?.docstatus,
            type: "input",
        } as EditableTupleCardLineTextProps,
        custom_remarks: {
            formikX,
            name: "custom_remarks",
            editable: !data?.docstatus,
            type: "textarea",
        } as EditableTupleCardLineTextProps,
        transaction_date: {
            formikX,
            name: "transaction_date",
            editable: !data?.docstatus,
            type: "date",
        } as EditableTupleCardLineDateProps,
        delivery_date: {
            formikX,
            name: "delivery_date",
            editable: !data?.docstatus,
            type: "date",
        } as EditableTupleCardLineDateProps,
    }

    const { isChanged, setInitialObj } = useObjChange(formik.values)

    useEffect(() => {
        const values = {
            custom_customer_reference: data?.custom_customer_reference,
            custom_remarks: data?.custom_remarks,
            transaction_date: data?.transaction_date,
            customer: data?.customer,
            docstatus: data?.docstatus,
            items: _.get(data, 'items'),
            delivery_date: data?.delivery_date,
            discount_amount: data?.discount_amount,
        }
        formik.setValues(values)
        setInitialObj(values)
    }, [JSON.stringify(data)])

    const create = (values: any) => {
        toast.promise(createDoc("Sales Invoice", values), {
            error: (error: Error) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return err_msg?.message || "An error occurred";
            },
            success(response: any) {
                navigate(`/app/invoice/${get(response, 'name')}`)
                return "Invoice generation successfully";
            }
        });
    }

    const createDelivaryNote = async () => {
        let deliveryNoteModal = await getDeliveryNoteModal({
            method: SALES_ORDER.GET_DELIVERY_NOTE_MODEL,
            source_name: id
        })

        deliveryNoteModal = get(deliveryNoteModal, 'message', {})

        const delivaryNote = await createDoc("Delivery Note", {
            ...deliveryNoteModal
        })

        return delivaryNote
    }

    const onUpdateDoc = (value: any, successMsg: string) => {
        if (id) {
            toast.promise(updateDoc("Sales Order", id, value), {
                loading: "Updating...",
                error: (error: any) => {
                    const serverMessages = get(error, '_server_messages', {})
                    const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                    const message = customeJsonParser(jsonParsedServerMessage[0], '')
                    return message?.message || error.message || "An error occurred";
                },
                success() {
                    return successMsg;
                }
            });
        } else {
            toast.error("The document id cannot be found")
        }
    }

    const onSaveHandler = () => showConfirmationDialog({
        onConfirm: () => {
            const { transaction_date, delivery_date, discount_amount, ...rest } = formik.values
            onUpdateDoc({
                ...rest,
                transaction_date: moment(transaction_date).format('YYYY-MM-DD'),
                delivery_date: moment(delivery_date).format('YYYY-MM-DD'),
                discount_amount: +discount_amount || 0
            }, "Update document successfully")
        },
        description: "Are you sure, You want to update this document?"
    })

    const onSubmitHandler = () => showConfirmationDialog({
        onConfirm: () => onUpdateDoc({ docstatus: 1 }, "Document submitted successfully"),
        description: "Are you sure, You want to submit this document?"
    })

    const deleteHandler = () => {
        toast.promise(deleteDoc('Sales Order', id,), {
            loading: 'Deleting...',
            error: (error: any) => {
                const serverMessages = get(error, '_server_messages', {})
                const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                const message = customeJsonParser(jsonParsedServerMessage[0], '')
                return message?.message || error.message || "An error occurred";
            },
            success() {
                keyInvalidator([SALES_ORDER_TAGS.SALES_ORDER_VIEW, SALES_ORDER_TAGS.SALES_ORDER_LIST, SALES_ORDER_TAGS.SALES_ORDER_LIST])
                navigate("/app/sales-order")
                return "Sales Order has been deleted successfully.";
            },
            finally() {
            },
        });
    }

    const onGenerateInvoiceHandler = () => showConfirmationDialog({
        onConfirm: () => call({
            method: SALES_ORDER.GENERATE_SALES_INVOICE,
            source_name: id
        }).then((value: any) => {
            create({ ...value?.message, update_stock: 1 })
        }).catch((_error: any) => {
            toast("Invoice generation failed")
        }),
        description: "Are you sure, You want to generate sales invoice?"
    })

    const onGenerateDeliveryNote = () => showConfirmationDialog({
        onConfirm: () => {
            toast.promise(createDelivaryNote(), {
                loading: 'Deleting...',
                error: (error: any) => {
                    return frappeErrorHandlerV2(error)
                },
                success(res) {
                    keyInvalidator([swrKey, SALES_ORDER_TAGS.SALES_ORDER_LIST])
                    navigate(`/app/delivery-note/${get(res, 'name')}`)
                    return "Delivery Note  has been created successfully.";
                },
                finally() {
                },
            });
        },
        description: "Are you sure, You want to generate delivery note?"
    })

    const onCancelHandler = () => showConfirmationDialog({
        onConfirm: () => onUpdateDoc({ docstatus: 2 }, "Document canceled successfully"),
        description: `Are you sure!, Permanently cancel ${id}`
    })

    const print = () => {
        setIsPrinting(true)
        toast.promise(axios.post(`${url}/api/method/${SALES_ORDER.PRINT}`, { id }, {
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
                        title: "Delete Sales Order",
                        description: "Are you sure you want to delete this sales order?",
                        onConfirm: deleteHandler
                    })
                },

                buttonVariant: "destructive",
            },
        ],
        1:
            [
                ...canCreateSi ? [
                    {
                        text: "Cancel",
                        onClick: () => onCancelHandler(),
                        buttonVariant: "destructive"
                    },
                    {
                        text: "Create Sales Invoice",
                        onClick: () => onGenerateInvoiceHandler(),
                        buttonVariant: "default",
                    },

                ] :
                    [{
                        text: "Cancel",
                        onClick: () => onCancelHandler(),
                        buttonVariant: "destructive"
                    }],
                {

                    text: "Create Delivery Note",
                    onClick: () => onGenerateDeliveryNote(),
                    buttonVariant: "default",
                    hide: !canCreateDeliveryDoc,
                }

            ],
        2: [
            {
                text: "Delete",
                onClick: () => {
                    showConfirmationDialog({
                        title: "Delete Sales Order",
                        description: "Are you sure you want to delete this sales order?",
                        onConfirm: deleteHandler
                    })
                },

                buttonVariant: "destructive",
            },
        ]
    }

    const pageActions: PageHeaderActions = [
        ...get(actionByStatus, get(data, 'docstatus'), []),
        {
            text: "Print",
            onClick: printDisclosure.onOpen,
            buttonVariant: "default"
        },
    ]


    return (
        <>
            <PageHeader statusColorSchema={docStatusColorSchemaV2[get(data, 'status')]} status={get(data, 'status')} formik={formik} enableBackButton isLoading={loadingState} title={id ?? ""}
                subtitle="Sales Order"
                actions={pageActions} />

            <ViewAddItemModal openAddItemModal={openAddItemModal} setOpenAddItemModal={setOpenAddItemModal} parentFormik={formik} />
            <PrintTemplateSelector disclosure={printDisclosure} type={"Sales Order"} />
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
                    <div className="grid grid-cols-2 gap-3">
                        <TupleCard isLoading={loadingState} title="Order Information">
                            <TupleCardLine title="Order Number" value={data?.name} />
                            <TupleCardLine editableConfig={editableConfigs.custom_customer_reference}
                                value={stringIsEmpty(get(formik.values, 'custom_customer_reference'))}
                                title="Customer ref." />
                            <TupleCardLine editableConfig={editableConfigs.custom_remarks}
                                value={stringIsEmpty(get(formik.values, 'custom_remarks'))}
                                title="Remarks" />
                            <TupleCardLine type="link" onLinkClick={() => navigate(`/app/customer/${data?.customer}`)}
                                title="Customer" value={data?.customer} />
                            <TupleCardLine editableConfig={editableConfigs.transaction_date} title="Order Date"
                                value={formik.values.transaction_date} />
                            <TupleCardLine title="Delivery Date" editableConfig={editableConfigs.delivery_date}
                                value={formik.values.delivery_date} />
                            <TupleCardLine title="Grand Total"
                                value={currencyFormatter(get(data, 'grand_total', 0))} />
                            <TupleCardLine title="Invoice Naming Series" value={data?.naming_series} />

                            <TupleCardLine type="badge" colorSchema={get(docStatusColorSchemaV2, data?.billing_status)}
                                title="Billing Status" value={data?.billing_status} />
                        </TupleCard>

                        <div>
                            <TupleCard isLoading={loadingState} title="Document Information">
                                <TupleCardLine type="badge" colorSchema={docStatusColorSchema[data?.docstatus]}
                                    title="Document Status" value={docStatusMapper[data?.docstatus]} />
                                <TupleCardLine title="Created On" value={dateFormatter(data?.creation)} />
                                <TupleCardLine title="Modified On" value={dateFormatter(data?.modified)} />
                                <TupleCardLine title="Owner" value={data?.owner} />
                                <TupleCardLine title="Modified By" value={data?.modified_by} />
                            </TupleCard>

                            <TupleCard isLoading={loadingState} title="Invoice Progress Summary">
                                <TupleCardLine
                                    title="Total Ordered Quantity"
                                    value={truncateToTwoDecimals(get(data, 'total_order_qty')).toString()}
                                />

                                <TupleCardLine
                                    title="Total Invoiced Quantity"
                                    value={truncateToTwoDecimals(get(data, 'total_invoiced_qty')).toString()}
                                />

                                <TupleCardLine
                                    title="Remaining Quantity to Invoice"
                                    value={truncateToTwoDecimals(get(data, 'remaining_qty')).toString()}
                                />

                            </TupleCard>
                        </div>
                    </div>

                    <Panel title="Items" actions={[{ text: 'Add Item', onClick: () => setOpenAddItemModal(true), isDisabled: docstatus }]}>
                        <ItemListDataTable parentFormik={formik} />
                    </Panel>

                    <div className="mt-3">
                        <Panel title="Sales Invoice">
                            <SalesInvoicesListDataTable getHasInvoice={setIsInvoice} id={id ?? ""} />
                        </Panel>
                    </div>

                </TabsContent>
                <TabsContent value="connections" className="mt-3">
                    <div className="mt-3">
                        <Panel title="Connections">
                            <Connections docType={"Sales Order"} docName={id} />
                        </Panel>
                    </div>
                </TabsContent>
            </Tabs>
        </>
    )
}

export default ViewSalesOrderPage

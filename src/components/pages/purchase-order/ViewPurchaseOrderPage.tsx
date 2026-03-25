import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import Modal from "@/components/common/modal/Modal.tsx";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import TupleCard from "@/components/common/tuple-card/TupleCard.tsx";
import TupleCardLine, {
    EditableTupleCardLineDateProps,
    EditableTupleCardLineTextProps
} from "@/components/common/tuple-card/TupleCardLine.tsx";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog.tsx";
import useDisclosure from "@/components/hooks/useDisclosure";
import { useFormikX } from "@/components/hooks/useFormikX.tsx";
import useIsLoading from "@/components/hooks/useIsLoading.ts";
import { useObjChange } from "@/components/hooks/useObjChange.ts";
import { useTabs } from "@/components/hooks/useTabs";
import { htmlSanitizer } from "@/components/libs/libs";
import ItemsListDataTable from "@/components/pages/purchase-order/components/ItemListDataTable.tsx";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { COMMON, COMMON_METHODS, PURCHASE_ORDER } from "@/consts/methods.consts.ts";
import { docStatusColorSchema, docStatusColorSchemaV2, docStatusMapper, trueFalseTypoMapper, UOM, yesNoColorSchemaV2 } from "@/consts/schema.consts.ts";
import { PURCHASE_ORDER_TAGS, PURCHASE_RECEIPT_TAGS } from "@/consts/tag.consts.ts";
import { currencyFormatter, customeJsonParser, dateFormatter, frappeErrorHandlerV2, stringIsEmpty } from "@/utils/utils.ts";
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
import { get, isEmpty } from "lodash";
import moment from "moment/moment";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";
import TaxAndChargeTable from "./components/TaxAndChargeTable";
import UpdateItemModal from "./components/update-Item-modal";
import Connections from "./connections/Connections";

const ViewPurchaseOrderPage = () => {
    const { id } = useParams()
    const swrKey = PURCHASE_ORDER_TAGS.VIEW + id
    const navigate = useNavigate();
    const [isPrinting, setIsPrinting] = useState<boolean>(false)
    const updateItemDisclosure = useDisclosure()

    const [openAddItemModal, setOpenAddItemModal] = useState(false)
    const { showConfirmationDialog } = useConfirmationDialog()
    const [storeValue] = useLocalStorage('organization_details', '')
    const url = get(storeValue, 'url', '')
    const tabProps = useTabs("general")

    const { deleteDoc, loading: deleting } = useFrappeDeleteDoc({ invalidateKeys: [PURCHASE_ORDER_TAGS.LIST] })
    const { data: _data, isLoading } = useFrappeGetCall(PURCHASE_ORDER.GET, { id }, id ? swrKey : null)
    const { updateDoc, loading } = useFrappeUpdateDoc({ invalidateKeys: [swrKey, PURCHASE_ORDER_TAGS.LIST] })
    const { call: createPR, loading: creatingPR } = useFrappePostCall(
        PURCHASE_ORDER.CREATE_PR,
        {
            invalidateKeys: [
                `${PURCHASE_ORDER_TAGS.VIEW + id}`,
                `${PURCHASE_ORDER_TAGS.PURCHASE_RECEIPT_LIST + id}`
            ]
        }
    )
    const { call: addItemLine, loading: addingItem } = useFrappePostCall(PURCHASE_ORDER.GET_ITEM_LINE_DETAILS)

    const { call: checkUpdateAbility } = useFrappePostCall(PURCHASE_ORDER.CHECK_ITEM_UPDATE_ABILITY)

    const data = get(_data, 'message')
    const loadingState = useIsLoading(isLoading, loading, creatingPR, deleting, addingItem)
    const docstatus = get(data, 'docstatus') || 0
    const isEditable = get(data, 'docstatus') == 0 ? true : false
    const canUpdateItem = get(data, 'can_update_items', false)

    const formikX = useFormikX({
        initialValues: {
            transaction_date: data?.transaction_date,
        },
        validationSchema: Yup.object({}),
        onSubmit() {
        }
    })

    const formik = formikX.formik;

    const addItemFormik = useFormik({
        initialValues: {
            uom: "Nos",
            custom_discount_percentage_p: 0,
            custom_discount_amount_q: 0,

        } as any,
        validationSchema: Yup.object({
            item_code: Yup.string().required("Item is required"),
            qty: Yup.number().required("Quantity is required").typeError('only numbers are allowed'),
            custom_discount_amount_q: Yup.number()
                .typeError('Discount must be a number')
                .min(0, 'Discount cannot be negative')
                .nullable(),
            custom_discount_percentage_p: Yup.number()
                .typeError('Discount must be a number')
                .min(0, 'Discount cannot be negative')
                .nullable(),
        }),
        onSubmit: async (values) => {
            const tableData = get(formik.values, 'items', [])
            try {

                toast.promise(updateDoc("Purchase Order", get(formik.values, 'name'), { items: [...tableData, values] }), {
                    loading: "Saving...",
                    error: (error: any) => {
                        const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                        return htmlSanitizer(err_msg?.message || "An error occurred");
                    },
                    success() {
                        keyInvalidator([swrKey])
                        return 'Purchase order has been updated';
                    }
                });

                // formik.setFieldValue('items', [...tableData, {
                //     ...lineDetails,
                //     idx: size(tableData) + 1,
                //     price_list_rate: get(addItemFormik.values, 'price_list_rate') ? get(addItemFormik.values, 'price_list_rate') : get(lineDetails, 'price_list_rate'),
                //     rate: get(addItemFormik.values, 'price_list_rate') ? get(addItemFormik.values, 'price_list_rate') : get(lineDetails, 'price_list_rate'),
                //     description: lineDetails?.description,
                //     item_name: lineDetails?.item_name,
                //     item_code: lineDetails?.item_code,
                //     schedule_date: lineDetails?.schedule_date,
                //     qty: lineDetails?.qty,
                //     amount: Number(lineDetails?.qty) * Number(get(addItemFormik.values, 'price_list_rate') ? get(addItemFormik.values, 'price_list_rate') : get(lineDetails, 'price_list_rate')),
                //     unit_price: get(addItemFormik.values, 'price_list_rate') ? get(addItemFormik.values, 'price_list_rate') : get(lineDetails, 'price_list_rate')
                // }])
                addItemFormik.resetForm()
                setOpenAddItemModal(false)
            } catch (error: any) {
                const serverMessages = get(error, '_server_messages', {})
                const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                const message = customeJsonParser(jsonParsedServerMessage[0], '')
                toast.error(message?.message || error.message || "An error occurred");
                throw error
            }
        }
    });

    // const {data: itemData} = useFrappeGetDoc("Item", addItemFormik.values.item_code, addItemFormik.values.item_code ? addItemFormik.values.item_code : null)

    useEffect(() => {
        if (get(addItemFormik.values, 'item_code')) {
            addItemLine({
                'item_code': get(addItemFormik.values, 'item_code'),
                qty: 1,
                transaction_date: get(formik.values, 'transaction_date', '')
            }).then((res: any) => {
                addItemFormik.setFieldValue("price_list_rate", get(res, 'message.price_list_rate'))
            })
        }
    }, [JSON.stringify(get(addItemFormik.values, 'item_code'))])

    const editableConfigs = {
        transaction_date: {
            editable: !data?.docstatus,
            formikX,
            name: "transaction_date",
            type: "date",
        } as EditableTupleCardLineDateProps,
        custom_supplier_reference: {
            editable: !data?.docstatus,
            formikX,
            name: "custom_supplier_reference",
            type: "input",
        } as EditableTupleCardLineTextProps,
        custom_remarks: {
            editable: !data?.docstatus,
            formikX,
            name: "custom_remarks",
            type: "textarea",
        } as EditableTupleCardLineTextProps,
    }

    const deleteHandler = () => {
        toast.promise(deleteDoc('Purchase Order', id,), {
            loading: 'Deleting...',
            error: (error: any) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return htmlSanitizer(err_msg?.message || "An error occurred");
            },
            success() {
                keyInvalidator([swrKey, PURCHASE_ORDER_TAGS.PURCHASE_RECEIPT_LIST + id])
                navigate("/app/purchase-order")
                return "Purchase order has been deleted successfully.";
            },
            finally() {
            },
        });
    }

    const onUpdateDoc = (value: any, successMsg: string) => {
        if (id) {

            toast.promise(updateDoc("Purchase Order", id, value), {
                loading: "Updating...",
                error: (error: any) => {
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
            const { transaction_date, schedule_date, discount_amount, ...rest } = formik.values

            if (!isEmpty(payload)) {
                onUpdateDoc({
                    ...rest,
                    discount_amount: +payload.discount_amount || 0,
                    transaction_date: moment(transaction_date).format('YYYY-MM-DD'),
                    schedule_date: moment(schedule_date).format('YYYY-MM-DD'),
                    custom_discount_breakup: payload.custom_discount_breakup,
                }, "Update document successfully")

                return
            }

            onUpdateDoc({
                ...rest,
                discount_amount: +discount_amount,
                transaction_date: moment(transaction_date).format('YYYY-MM-DD'),
                schedule_date: moment(schedule_date).format('YYYY-MM-DD')
            }, "Update document successfully")
        },
        description: "Are you sure, You want to update this document?"
    })

    const onSubmitHandler = () => showConfirmationDialog({
        onConfirm: () => onUpdateDoc({ docstatus: 1 }, "Document submitted successfully"),
        description: "Are you sure, You want to submit this document?"
    })

    const upDateItemHandler = () => {
        toast.loading("Processing...");
        checkUpdateAbility({ po: id })
            .then(() => {
                toast.dismiss();
                updateItemDisclosure.setIsOpen(true);
            })
            .catch((error: any) => {
                toast.dismiss();
                const err_msg = error._server_messages
                    ? JSON.parse(JSON.parse(error._server_messages))
                    : null;
                toast.error(htmlSanitizer(err_msg?.message || "An error occurred"));
            })
    }

    const generatePurchaseReceipt = () => showConfirmationDialog({
        onConfirm: () => {
            toast.promise(createPR({ name: id }), {
                error: (error: Error) => {
                    return frappeErrorHandlerV2(error)
                },
                success(response) {
                    keyInvalidator([swrKey, PURCHASE_ORDER_TAGS.PURCHASE_RECEIPT_LIST + id, PURCHASE_RECEIPT_TAGS.LIST])
                    navigate(`/app/purchase-receipt/${get(response, 'message.name')}`)
                    return "Purchase Receipt generation successfully";
                }
            });
        },
        description: "Are you sure, You want to generate purchase receipt?"
    })

    const onCancelHandler = () => showConfirmationDialog({
        onConfirm: () => onUpdateDoc({ docstatus: 2 }, "Document canceled successfully"),
        description: `Are you sure!, Permanently cancel ${id}`
    })

    const { isChanged, setInitialObj } = useObjChange(formik.values)

    useEffect(() => {
        const values = {
            name: data?.name,
            transaction_date: data?.transaction_date,
            schedule_date: data?.schedule_date,
            custom_tax_included_in_basic_rate: data?.custom_tax_included_in_basic_rate,
            custom_supplier_reference: stringIsEmpty(data?.custom_supplier_reference),
            custom_remarks: stringIsEmpty(data?.custom_remarks),
            custom_is_tax_invoice: data?.custom_is_tax_invoice,
            items: get(data, 'items'),
            discount_amount: get(data, 'discount_amount', 0),
            grand_total: get(data, 'grand_total', 0),
            total: get(data, 'total', 0),
            net_total: get(data, 'net_total', 0),
            total_taxes_and_charges: get(data, 'total_taxes_and_charges', 0),
            custom_discount_breakup: get(data, 'custom_discount_breakup', []) || [],
        }
        formik.setValues(values)
        setInitialObj(values)
    }, [JSON.stringify(data)])

    const print = () => {
        setIsPrinting(true)
        toast.promise(axios.post(`${url}/api/method/${PURCHASE_ORDER.PRINT}`, { id }, {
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
                        title: "Delete Purchase Order",
                        description: "Are you sure you want to delete this Purchase order?",
                        onConfirm: deleteHandler
                    })
                },
                buttonVariant: "destructive"
            },
        ],
        1: data?.status === "To Receive and Bill" ? [
            {
                text: "Cancel",
                onClick: () => onCancelHandler(),
                buttonVariant: "destructive"
            },
            {
                text: "Update Item",
                hide: !canUpdateItem,
                onClick: () => upDateItemHandler(),
                buttonVariant: "default"
            },
            {
                text: "Create Purchase Receipt",
                onClick: () => generatePurchaseReceipt(),
                buttonVariant: "default"
            }
        ] : [
            {
                text: "Cancel",
                onClick: () => onCancelHandler(),
                buttonVariant: "destructive"
            },
            {
                text: "Update Item",
                hide: !canUpdateItem,
                onClick: () => upDateItemHandler(),
                buttonVariant: "default"
            }
        ],
        2: [
            {
                text: "Delete",
                onClick: () => {
                    showConfirmationDialog({
                        title: "Delete Purchase Order",
                        description: "Are you sure you want to delete this Purchase order?",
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
            onClick: print,
            buttonVariant: 'default',
            isDisabled: isPrinting
        },
    ]

    const addItemLinePanelActions = [{
        text: 'Add Item',
        onClick: () => setOpenAddItemModal(true),
        isDisabled: !isEditable
    }]


    return (
        <>
            <PageHeader status={get(data, 'status')} statusColorSchema={docStatusColorSchemaV2[get(data, 'status')]} formik={formik} enableBackButton isLoading={loadingState} title={id ?? ""} subtitle="Purchase Order"
                actions={pageActions} />

            <UpdateItemModal updateItemDisclosure={updateItemDisclosure} purchase_order={data} />

            <Modal className={'max-w-[600px]'} modalDialogTrigger={false} label={"Modal loading state"}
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

                    <FormInput type="number" label="Quantity" formik={addItemFormik} name="qty" isRequired />
                    <FormDropDown method={COMMON_METHODS.GET_UOM_DD} swrConfig={{ revalidateIfStale: true }} label="UOM" formik={addItemFormik} name="uom" />
                    <FormInput type="number" label="Unit Price" formik={addItemFormik} name="price_list_rate" />
                    <FormInput type="number" label="Discount Amount (Q)" formik={addItemFormik} name="custom_discount_amount_q" />
                    <FormInput type="number" label="Discount Percentage (P)" formik={addItemFormik} name="custom_discount_percentage_p" />
                </div>
            </Modal>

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
                        <TupleCard isLoading={loadingState} title="General Information">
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
                                value={data?.supplier_name}
                            />

                            <TupleCardLine
                                editableConfig={editableConfigs.custom_supplier_reference}
                                title="Supplier Reference"
                                value={formik.values.custom_supplier_reference}
                            />

                            <TupleCardLine
                                editableConfig={editableConfigs.custom_remarks}
                                title="Remarks"
                                value={formik.values.custom_remarks}
                            />

                            <TupleCardLine
                                editableConfig={editableConfigs.transaction_date}
                                title="Order Date"
                                value={formik.values.transaction_date}
                            />

                            <TupleCardLine
                                title="Delivery Date"
                                value={get(data, 'schedule_date')}
                            />

                            {/* <TupleCardLine title="Total Tax Amount"
                                   value={currencyFormatter(get(data, 'taxes_and_charges_added', 0).toFixed(2))}/> */}

                            <TupleCardLine
                                title="Grand Total"
                                value={currencyFormatter(get(data, 'grand_total', 0).toFixed(2))}
                            />

                            {/* <TupleCardLine title="Total"
                                   value={currencyFormatter(get(data, 'total', 0).toFixed(2))}/> */}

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

                        <TupleCard isLoading={loadingState} title="Document Information">
                            <TupleCardLine type="badge" colorSchema={docStatusColorSchema[data?.docstatus]}
                                title="Document Status" value={docStatusMapper[data?.docstatus]} />
                            <TupleCardLine title="Created On" value={dateFormatter(data?.creation)} />
                            <TupleCardLine title="Modified On" value={dateFormatter(data?.modified)} />
                            <TupleCardLine title="Owner" value={data?.owner} />
                            <TupleCardLine title="Modified By" value={data?.modified_by} />
                        </TupleCard>
                    </div>

                    <Panel title="Items"
                        actions={addItemLinePanelActions}>
                        <ItemsListDataTable onSave={onSaveHandler} docstatus={docstatus} isEditable={!data?.docstatus} parentFormik={formik} />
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
                            <Connections docType={"Purchase Order"} docName={id} />
                        </Panel>
                    </div>
                </TabsContent>

            </Tabs>

        </>
    )
}

export default ViewPurchaseOrderPage



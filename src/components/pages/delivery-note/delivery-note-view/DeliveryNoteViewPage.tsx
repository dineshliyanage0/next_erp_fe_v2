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
import { useSwrKey } from "@/components/hooks/useSwrKey";
import { COMMON, DELIVERY_NOTE, SALES_INVOICE, SALES_ORDER } from "@/consts/methods.consts.ts";
import { docStatusColorSchema, docStatusColorSchemaV2, docStatusMapper } from "@/consts/schema.consts";
import { DELIVERY_NOTE_TAGS, SALES_ORDER_TAGS } from "@/consts/tag.consts.ts";
import { currencyFormatter, customeJsonParser, dateFormatter, frappeErrorHandler, frappeErrorHandlerV2, stringIsEmpty, truncateToTwoDecimals } from "@/utils/utils.ts";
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
import ItemListDataTable from "./components/ItemListDataTable";
import ViewAddItemModal from "./components/ViewAddItemModal";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTabs } from "@/components/hooks/useTabs";
import Connections from "../../purchase-order/connections/Connections";

const DeliveryNoteViewPage = () => {
    const { id } = useParams()
    const swrKey: any = id ? useSwrKey(DELIVERY_NOTE_TAGS.VIEW, [id]) : null
    const navigate = useNavigate()
    const [openAddItemModal, setOpenAddItemModal] = useState(false)
    const tabProps = useTabs("general")

    const { showConfirmationDialog } = useConfirmationDialog()

    const { data: _data, isLoading } = useFrappeGetCall(DELIVERY_NOTE.GET, { id }, id ? swrKey : null)
    const { updateDoc, loading } = useFrappeUpdateDoc()
    const { deleteDoc, loading: deleting } = useFrappeDeleteDoc()
    const { call, loading: mapping } = useFrappePostCall(COMMON.MAKE_MAPPED_DOC)
    const {
        createDoc,
        loading: generating
    } = useFrappeCreateDoc()

    const loadingState = useIsLoading(isLoading, loading, generating, mapping, deleting)
    const data = _.get(_data, 'message')
    const docstatus = _.get(data, "docstatus")
    const canCreateSi = _.get(data, "can_create_si")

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
        posting_date: {
            formikX,
            name: "posting_date",
            editable: !data?.docstatus,
            type: "date",
        } as EditableTupleCardLineDateProps,
    }

    const { isChanged, setInitialObj } = useObjChange(formik.values)

    useEffect(() => {
        const values = {
            custom_customer_reference: data?.custom_customer_reference,
            custom_remarks: data?.custom_remarks,
            posting_date: data?.posting_date,
            customer: data?.customer,
            docstatus: data?.docstatus,
            items: _.get(data, 'items'),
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
                keyInvalidator(
                    [
                        DELIVERY_NOTE_TAGS.LIST,
                        SALES_ORDER_TAGS.SALES_ORDER_LIST,
                        SALES_ORDER_TAGS.SALES_ORDER_VIEW,
                        SALES_INVOICE.LIST, swrKey
                    ]
                )
                navigate(`/app/invoice/${get(response, 'name')}`)
                return "Invoice generation successfully";
            }
        });
    }

    const onUpdateDoc = (value: any, successMsg: string) => {
        if (id) {
            toast.promise(updateDoc("Delivery Note", id, value), {
                loading: "Updating...",
                error: (error: any) => {
                    return frappeErrorHandlerV2(error)
                },
                success() {
                    keyInvalidator(
                        [
                            DELIVERY_NOTE_TAGS.LIST,
                            SALES_ORDER_TAGS.SALES_ORDER_LIST,
                            SALES_ORDER_TAGS.SALES_ORDER_VIEW,
                            swrKey
                        ]
                    )
                    return successMsg;
                }
            });
        } else {
            toast.error("The document id cannot be found")
        }
    }

    const onSaveHandler = () => showConfirmationDialog({
        onConfirm: () => {
            const { posting_date, discount_amount, ...rest } = formik.values
            onUpdateDoc({
                ...rest,
                transaction_date: moment(posting_date).format('YYYY-MM-DD'),
                discount_amount: + discount_amount || 0
            }, "Delivery note has been updated uccessfully")
        },
        description: "Are you sure, You want to update this document?"
    })

    const onSubmitHandler = () => showConfirmationDialog({
        onConfirm: () => onUpdateDoc({ docstatus: 1 }, "Delivery note has been submitted successfully"),
        description: "Are you sure, You want to submit this document?"
    })

    const deleteHandler = () => {
        toast.promise(deleteDoc('Delivery Note', id,), {
            loading: 'Deleting...',
            error: (error: any) => {
                return frappeErrorHandlerV2(error)
            },
            success() {
                keyInvalidator([SALES_ORDER_TAGS.SALES_ORDER_VIEW, SALES_ORDER_TAGS.SALES_ORDER_LIST, DELIVERY_NOTE_TAGS.LIST])
                navigate("/app/delivery-note", { replace: true })
                return "Delivery Note has been deleted successfully.";
            },
            finally() {
            },
        });
    }

    const onGenerateInvoiceHandler = () => showConfirmationDialog({
        onConfirm: () => call({
            method: DELIVERY_NOTE.GENERATE_SALES_INVOICE,
            source_name: id
        }).then((value: any) => {
            create({ ...value?.message, update_stock: 0, remarks: data?.custom_remarks })
        }).catch((_error: any) => {
            toast.error(frappeErrorHandlerV2(_error))
        }),
        description: "Are you sure, You want to generate sales invoice?"
    })


    const onCancelHandler = () => showConfirmationDialog({
        onConfirm: () => onUpdateDoc({ docstatus: 2 }, "Delivery note has been canceled successfully"),
        description: `Are you sure!, Permanently cancel ${id}`
    })

    const pageActions: PageHeaderActions = [
        {
            text: "Save",
            isDisabled: data?.docstatus,
            onClick: () => onSaveHandler(),
            buttonVariant: "default",
            hide: get(data, 'docstatus') != 0 || !isChanged
        },
        {
            text: "Submit",
            isDisabled: data?.docstatus,
            onClick: () => onSubmitHandler(),
            buttonVariant: "default",
            hide: get(data, 'docstatus') != 0 || isChanged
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
            hide: [1].includes(get(data, 'docstatus'))
        },
        {
            text: "Cancel",
            onClick: () => onCancelHandler(),
            buttonVariant: "destructive",
            hide: [0, 2].includes(get(data, 'docstatus'))
        },
        {
            text: "Create Sales Invoice",
            onClick: () => onGenerateInvoiceHandler(),
            buttonVariant: "default",
            hide: !canCreateSi || get(data, 'docstatus') != 1
        },
    ]


    return (
        <>
            <PageHeader statusColorSchema={docStatusColorSchemaV2[get(data, 'status')]} status={get(data, 'status')} formik={formik} enableBackButton isLoading={loadingState} title={id ?? ""}
                subtitle="Delivery Note"
                actions={pageActions} />

            <ViewAddItemModal openAddItemModal={openAddItemModal} setOpenAddItemModal={setOpenAddItemModal} parentFormik={formik} />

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
                            <TupleCardLine title="Delivery Note No." value={data?.name} />
                            <TupleCardLine editableConfig={editableConfigs.custom_customer_reference}
                                value={stringIsEmpty(get(formik.values, 'custom_customer_reference'))}
                                title="Customer ref." />
                            <TupleCardLine editableConfig={editableConfigs.custom_remarks}
                                value={stringIsEmpty(get(formik.values, 'custom_remarks'))}
                                title="Remarks" />
                            <TupleCardLine type="link" onLinkClick={() => navigate(`/app/customer/${data?.customer}`)}
                                title="Customer" value={data?.customer} />
                            <TupleCardLine editableConfig={editableConfigs.posting_date} title="Posting Date"
                                value={formik.values.posting_date} />
                            <TupleCardLine title="Grand Total"
                                value={currencyFormatter(get(data, 'grand_total', 0))} />
                            <TupleCardLine title="Invoice Naming Series" value={data?.naming_series} />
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
                                    title="Amount Billed (%)"
                                    value={truncateToTwoDecimals(get(data, 'per_billed')).toString()}
                                />

                                <TupleCardLine
                                    title="Installed (%)"
                                    value={truncateToTwoDecimals(get(data, 'per_installed')).toString()}
                                />

                                <TupleCardLine
                                    title="Returned (%)"
                                    value={truncateToTwoDecimals(get(data, 'per_returned')).toString()}
                                />

                            </TupleCard>

                        </div>
                    </div>

                    <Panel title="Items" actions={[{ text: 'Add Item', onClick: () => setOpenAddItemModal(true), isDisabled: docstatus }]}>
                        <ItemListDataTable parentFormik={formik} />
                    </Panel>
                </TabsContent>
                <TabsContent value="connections" className="mt-3">
                    <div className="mt-3">
                        <Panel title="Connections">
                            <Connections docType={"Delivery Note"} docName={id} />
                        </Panel>
                    </div>
                </TabsContent>
            </Tabs>
        </>
    )
}

export default DeliveryNoteViewPage

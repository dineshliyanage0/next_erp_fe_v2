import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import TupleCard from "@/components/common/tuple-card/TupleCard.tsx";
import TupleCardLine, {
    EditableTupleCardLineDropdownProps,
    EditableTupleCardLineTextProps
} from "@/components/common/tuple-card/TupleCardLine.tsx";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog.tsx";
import { useFormikX } from "@/components/hooks/useFormikX.tsx";
import { useTabs } from "@/components/hooks/useTabs";
import { useTupleCardDirtyDetector } from "@/components/hooks/useTupleCardDirtyDetector";
import PurchaseReceiptListDataTable from "@/components/pages/supplier/components/PurchaseReceiptListDataTable.tsx";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SUPPLIER } from "@/consts/methods.consts.ts";
import { trueFalseTypoMapper } from "@/consts/schema.consts";
import { SUPPLIER_TAGS } from "@/consts/tag.consts.ts";
import { dateFormatter } from "@/utils/utils.ts";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { keyInvalidator, useFrappeDeleteDoc, useFrappeGetCall, useFrappeGetDoc, useFrappePostCall } from "frappe-react-hooks";
import _, { get } from "lodash";
import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";
import ContactsTab from "./components/ContactsTab";
import PurchaseInvoiceListDataTable from "./components/PurchaseInvoiceListDataTable";
import SupplierGeneralStatCards from "./components/SupplierGeneralStatCards";
import SupplierOverpaidPaymentListDataTable from "./components/SupplierOverpaidPaymentListDataTable";
import SupplierPaymentListDataTable from "./components/SupplierPaymentListDataTable";
import useDisclosureState from "@/components/hooks/useDisclosureState";
import PurchaseInvoiceSummaryModal from "./components/PurchaseInvoiceSummaryModal";
import { useSwrKey } from "@/components/hooks/useSwrKey";

const ViewSupplierPage = () => {
    const { id } = useParams()
    const navigate = useNavigate()
    const swrKey = useSwrKey(SUPPLIER_TAGS.VIEW, id)
    const tabProps = useTabs("general")

    const { showConfirmationDialog, hideConfirmationDialog } = useConfirmationDialog()
    const purchaseInvoiceSummaryDisclosure = useDisclosureState()

    const { data, isLoading, mutate } = useFrappeGetDoc("Supplier", id,swrKey)
    const { data: supplierGroupList } = useFrappeGetCall(SUPPLIER.GET_SUPPLIER_GROUP_LIST)
    const { call, loading } = useFrappePostCall(SUPPLIER.SUPPLIER_UPDATE)
    const { deleteDoc } = useFrappeDeleteDoc({ invalidateKeys: [SUPPLIER_TAGS.SUPPLIER_LIST] })

    const onUpdateDoc = (values: any) => {
        if (id) {
            toast.promise(call({ name: id, ...values }), {
                loading: "Updating...",
                error: (error: Error) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return err_msg?.message || "An error occurred";
                },
                success(res) {
                    const name = get(res, 'message.name')
                    if (name != get(data, 'name')) {
                        keyInvalidator([swrKey as any, SUPPLIER_TAGS.SUPPLIER_LIST])
                        navigate(`/app/supplier/${name}`, { replace: true })
                    }
                    keyInvalidator([swrKey as any, SUPPLIER_TAGS.SUPPLIER_LIST])
                    return "Supplier updated successfully";
                }
            });
        } else {
            toast.error("The document id cannot be found")
        }
    }

    const onDeleteDoc = () => {
        hideConfirmationDialog()
        toast.promise(deleteDoc("Supplier", id), {
            loading: "Deleting...",
            error: (error: Error) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return err_msg?.message || "An error occurred";
            },
            success() {
                navigate("/app/supplier")
                return "Successfully deleted the supplier";
            }
        });
    }

    const formikX = useFormikX({
        initialValues: {},
        validationSchema: Yup.object({}),
        onSubmit: values => showConfirmationDialog({
            onConfirm: () => onUpdateDoc(values),
            description: "Are you sure, You want to update this document?"
        })
    })
    const formik = formikX.formik;

    useEffect(() => {
        if (!_.isEmpty(data)) {
            formik.setValues(data)
        }
    }, [JSON.stringify(data), isLoading])

    const editableConfigs = {
        supplier_name: {
            formikX,
            name: "supplier_name",
            type: "input",
        } as EditableTupleCardLineTextProps,
        custom_address: {
            formikX,
            name: "custom_address",
            type: "textarea",
        } as EditableTupleCardLineTextProps,
        tax_id: {
            formikX,
            name: "tax_id",
            type: "input",
        } as EditableTupleCardLineTextProps,
        supplier_group: {
            formikX,
            name: "supplier_group",
            type: "dropdown",
            swrConfig: { revalidateIfStale: true },
            options: _.get(supplierGroupList, "message", [])
        } as EditableTupleCardLineDropdownProps,
        supplier_type: {
            formikX,
            name: "supplier_type",
            type: "dropdown",
            method: SUPPLIER.GET_SUPPLIER_TYPE_DD,
            swrConfig: { revalidateIfStale: true }
        } as EditableTupleCardLineDropdownProps,
        disabled: {
            formikX,
            name: "disabled",
            type: "dropdown",
            options: trueFalseOptionList
        } as EditableTupleCardLineDropdownProps,
    }

    const pageActions: PageHeaderActions = [
        {
            text: "Save",
            onClick: formik.submitForm,
            isDisabled: !useTupleCardDirtyDetector(formikX.formik),
            buttonVariant: "default"
        },
        {
            text: "Delete",
            onClick: () => showConfirmationDialog({
                onConfirm: () => onDeleteDoc(),
                description: "Are you sure, You want to delete supplier?"
            }),
            buttonVariant: "destructive"
        },
        // {
        //     text: "Purchase Invoice Summary",
        //     buttonVariant: "default",
        //     onClick: () => { purchaseInvoiceSummaryDisclosure.onOpen({ supplier: id }) }
        // },
        {
            text: "Accounts Payable Report",
            onClick: () => {
                navigate(`/app/report/accounts-payable-v2?from_date=${'2024-01-01'}&party_type=Supplier&party=${id}`)
            },
            buttonVariant: "default"
        }
    ]

    return (
        <>
            <PurchaseInvoiceSummaryModal disclosure={purchaseInvoiceSummaryDisclosure} />
            <PageHeader formik={formik} enableBackButton isLoading={isLoading || loading} title={id ?? ""} subtitle="Supplier" actions={pageActions} />
            <Tabs {...tabProps}>
                <Panel>
                    <TabsList>
                        <TabsTrigger value="general">
                            General Information
                        </TabsTrigger>
                        <TabsTrigger value="contacts">
                            Contacts
                        </TabsTrigger>
                        <TabsTrigger value="purchase_receipts">
                            Purchase Receipts
                        </TabsTrigger>
                        <TabsTrigger value="purchase_invoices">
                            Purchase Invoices
                        </TabsTrigger>
                        <TabsTrigger value="payments">
                            Payments
                        </TabsTrigger>
                        <TabsTrigger value="overpaid">
                            Overpaid Payments
                        </TabsTrigger>
                    </TabsList>
                </Panel>

                <TabsContent value="general" className="mt-3">
                    <SupplierGeneralStatCards />

                    <div className="grid grid-cols-2 gap-3">
                        <TupleCard isLoading={isLoading || loading} title="Supplier Information">
                            <TupleCardLine title="Supplier Name" editableConfig={editableConfigs.supplier_name}
                                value={formik.values?.supplier_name} />
                            <TupleCardLine title="Address"
                                editableConfig={editableConfigs.custom_address}
                                value={formik.values?.custom_address} />
                            <TupleCardLine title="Tax No" editableConfig={editableConfigs.tax_id}
                                value={formik.values?.tax_id} />
                            <TupleCardLine title="Supplier Group" editableConfig={editableConfigs.supplier_group}
                                value={formik.values.supplier_group} />
                            <TupleCardLine title="Supplier Type" editableConfig={editableConfigs.supplier_type}
                                value={formik.values.supplier_type} />
                            <TupleCardLine type="badge" colorSchema={formik.values.disabled ? "red" : "green"}
                                editableConfig={editableConfigs.disabled}
                                value={trueFalseTypoMapper[formik.values.disabled]}
                                title="Disable" />
                        </TupleCard>

                        <TupleCard title="Document Information" isLoading={isLoading || loading}>
                            <TupleCardLine title="Created On" value={dateFormatter(data?.creation)} />
                            <TupleCardLine title="Modified On" value={dateFormatter(data?.modified)} />
                            <TupleCardLine title="Owner" value={data?.owner} />
                            <TupleCardLine title="Modified By" value={data?.modified_by} />
                        </TupleCard>
                    </div>

                </TabsContent>

                <TabsContent value="contacts" className="mt-3">
                    <ContactsTab id={id} />
                </TabsContent>

                <TabsContent value="purchase_receipts" className="mt-3">
                    <Panel disabled={isLoading || loading} title="Purchase Receipts">
                        <PurchaseReceiptListDataTable />
                    </Panel>
                </TabsContent>

                <TabsContent value="purchase_invoices" className="mt-3">
                    <Panel disabled={isLoading || loading} title="Purchase Invoices">
                        <PurchaseInvoiceListDataTable />
                    </Panel>
                </TabsContent>

                <TabsContent value="payments" className="mt-3">
                    <Panel disabled={isLoading || loading} title="Payments">
                        <SupplierPaymentListDataTable />
                    </Panel>
                </TabsContent>

                <TabsContent value="overpaid" className="mt-3">
                    <Panel disabled={isLoading || loading} title="Overpaid Payments">
                        <SupplierOverpaidPaymentListDataTable />
                    </Panel>
                </TabsContent>
            </Tabs>
        </>
    )
}

const trueFalseOptionList = [
    { label: "Yes", value: 1 },
    { label: "No", value: 0 }
]

const supplierTypeList = [
    { label: "Company", value: "Company" },
    { label: "Individual", value: "Individual" },
    { label: "Proprietorship", value: "Proprietorship" },
    { label: "Partnership", value: "Partnership" },
    { label: "MPCS", value: "MPCS" },
    { label: "Government", value: "Government" },
    { label: "PLC", value: "PLC" }
]

export default ViewSupplierPage
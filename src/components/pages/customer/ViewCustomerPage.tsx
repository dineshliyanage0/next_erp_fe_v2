import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import TupleCard from "@/components/common/tuple-card/TupleCard.tsx";
import TupleCardLine, {
    EditableTupleCardLineDropdownProps,
    EditableTupleCardLineSearchableSelectProps,
    EditableTupleCardLineTextProps
} from "@/components/common/tuple-card/TupleCardLine.tsx";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog.tsx";
import useDisclosure from "@/components/hooks/useDisclosure";
import { useFormikX } from "@/components/hooks/useFormikX.tsx";
import { useObjChange } from "@/components/hooks/useObjChange.ts";
import { useTabs } from "@/components/hooks/useTabs";
import { htmlSanitizer } from "@/components/libs/libs";
import SalesInvoicesListDataTable from "@/components/pages/customer/components/SalesInvoicesListDataTable.tsx";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CUSTOMER } from "@/consts/methods.consts.ts";
import { CUSTOMER_TAGS, SALES_INVOICE_TAG } from "@/consts/tag.consts.ts";
import { currencyFormatter, dateFormatter, stringIsEmpty } from "@/utils/utils.ts";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { keyInvalidator, useFrappeDeleteDoc, useFrappeGetCall, useFrappeUpdateDoc } from "frappe-react-hooks";
import _, { get } from "lodash";
import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";
import ContactsTab from "./components/ContactsTab";
import { CreditLimitTable } from "./components/CreditLimitTable";
import CustomerGeneralStatCards from "./components/CustomerGeneralStatCards";
import GenerateTaxInvoiceDialog from "./components/GenerateTaxInvoiceDialog";
import OverpaidEntriesListDataTable from "./components/OverpaidEntriesListDataTable";
import PaymentEntriesListDataTable from "./components/PaymentEntriesListDataTable";
import ReceivablesStatementProcessDialog from "./components/ReceivablesStatementProcessDialog";
import SalesInvoiceProcessDialog from "./components/SalesInvoiceProcessDialog";

const ViewCustomerPage = () => {
    const receivablesProcessDisclosure = useDisclosure()
    const salesInvoiceSummaryDisclosure = useDisclosure()
    const disclosure = useDisclosure()

    const tabProps = useTabs("general")
    const { id } = useParams()
    const navigate = useNavigate()

    const swrKey = CUSTOMER_TAGS.VIEW + id

    const { showConfirmationDialog, hideConfirmationDialog } = useConfirmationDialog()

    const { data, isLoading } = useFrappeGetCall(CUSTOMER.GET_CUSTOMER, { id }, id ? swrKey : null)
    const { updateDoc } = useFrappeUpdateDoc()
    const { deleteDoc } = useFrappeDeleteDoc()
    const { data: customerGroupList } = useFrappeGetCall(CUSTOMER.GET_CUSTOMER_GROUP_LIST)
    const { data: territoryList } = useFrappeGetCall(CUSTOMER.GET_CUSTOMER_TERRITORY_LIST)
    const { data: paymentTerms } = useFrappeGetCall(CUSTOMER.GET_PAYMENT_TERMS_FOR_DD)

    const customer = _.get(data, "message", {})
    const pumper = customer?.pumper

    const onUpdateDoc = (values: any) => {
        if (id) {
            toast.promise(updateDoc("Customer", id, values), {
                loading: "Updating...",
                error: (error: Error) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success(res) {
                    const name = get(res, 'name')
                    if (name != get(customer, 'name')) {
                        navigate(`/app/customer/${name}`, { replace: true })
                    }
                    keyInvalidator([swrKey, CUSTOMER_TAGS.LIST, SALES_INVOICE_TAG.GET_PAYMENT_TERMS])
                    return "Customer updated successfully";
                }
            });
        } else {
            toast.error("The document id cannot be found")
        }
    }

    const onDeleteDoc = () => {
        hideConfirmationDialog()
        toast.promise(deleteDoc("Customer", id), {
            loading: "Deleting...",
            error: (error: Error) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return err_msg?.message || "An error occurred";
            },
            success() {
                keyInvalidator([CUSTOMER_TAGS.LIST])
                navigate("/app/customer")
                return "Successfully deleted the customer";
            }
        });
    }

    const onPrintStatement = () => {
        receivablesProcessDisclosure.onOpen()
    }

    const onSalesInvoiceSummary = () => {
        salesInvoiceSummaryDisclosure.onOpen()
    }

    const formikX = useFormikX({
        initialValues: {},
        validationSchema: Yup.object({
            customer_name: Yup.string()
                .required("Full Name is required")
                .matches(/^[^/]*$/, "Full Name should not contain '/'"),
        }),
        onSubmit: values => showConfirmationDialog({
            onConfirm: () => onUpdateDoc(values),
            description: "Are you sure, You want to update this document?"
        })
    })

    const formik = formikX.formik;
    const { isChanged, setInitialObj } = useObjChange(formik.values)

    useEffect(() => {
        if (!_.isEmpty(customer)) {
            const values = {
                customer_name: customer?.customer_name,
                customer_group: customer?.customer_group,
                territory: customer?.territory,
                disabled: customer?.disabled,
                tax_id: customer?.tax_id || "N/A",
                custom_address: customer?.custom_address,
                custom_mobile: customer?.custom_mobile,
                custom_deposited_amount: customer?.custom_deposited_amount,
                payment_terms: customer?.payment_terms,
                default_sales_partner: customer?.default_sales_partner,
            }
            formik.setValues(values)
            setInitialObj(values)
        }
    }, [JSON.stringify(customer)])

    const editableConfigs = {
        customer_name: {
            formikX,
            name: "customer_name",
            type: "input",
        } as EditableTupleCardLineTextProps,
        custom_address: {
            formikX,
            name: "custom_address",
            type: "textarea",
        } as EditableTupleCardLineTextProps,
        custom_mobile: {
            formikX,
            name: "custom_mobile",
            type: "input",
            inputType: "number"
        } as EditableTupleCardLineTextProps,
        tax_id: {
            formikX,
            name: "tax_id",
            type: "input",
        } as EditableTupleCardLineTextProps,
        custom_deposited_amount: {
            formikX,
            name: "custom_deposited_amount",
            type: "input",
        } as EditableTupleCardLineTextProps,
        customer_group: {
            formikX,
            name: "customer_group",
            options: _.get(customerGroupList, "message", []),
            type: "dropdown",
        } as EditableTupleCardLineDropdownProps,
        territory: {
            formikX,
            name: "territory",
            options: _.get(territoryList, "message", []),
            type: "dropdown",
        } as EditableTupleCardLineDropdownProps,
        default_sales_partner: {
            formikX,
            name: "default_sales_partner",
            method: CUSTOMER.GET_SALES_PARTNERS_DD,
            methodBody: {},
            swrConfig: { revalidateIfStale: true },
            type: "searchable",
        } as EditableTupleCardLineSearchableSelectProps,
        disabled: {
            formikX,
            name: "disabled",
            type: "dropdown",
            options: trueFalseOptionList
        } as EditableTupleCardLineDropdownProps,
        payment_terms: {
            formikX,
            name: "payment_terms",
            type: "dropdown",
            options: _.get(paymentTerms, "message", []),
        } as EditableTupleCardLineDropdownProps,
    }

    const pageActions: PageHeaderActions = [
        {
            text: "Save",
            onClick: formik.submitForm,
            isDisabled: !isChanged,
            buttonVariant: "default"
        },
        {
            text: "Print Receivables Statement",
            buttonVariant: "default",
            onClick: () => onPrintStatement()
        },
        {
            text: "Sales Invoice Summary",
            buttonVariant: "default",
            onClick: () => onSalesInvoiceSummary()
        },
        {
            text: "Print Customer Bulk Tax Invoice",
            onClick: disclosure.onOpen,
            buttonVariant: "default"
        },
        // {
        //     text: "Delete",
        //     buttonVariant: "destructive",
        //     onClick: () => showConfirmationDialog({
        //         onConfirm: () => onDeleteDoc(),
        //         description: "Are you sure, You want to delete this document?"
        //     }),
        // }
    ]

    return (
        <>
            <ReceivablesStatementProcessDialog data={{ "customer": customer?.name }} disclosure={receivablesProcessDisclosure} />
            <SalesInvoiceProcessDialog data={{ "customer": customer?.name }} disclosure={salesInvoiceSummaryDisclosure} />
            <GenerateTaxInvoiceDialog disclosure={disclosure} data={{ "customer": customer?.name }} />

            <PageHeader formik={formik} enableBackButton isLoading={isLoading} title={customer?.name} subtitle="Customer"
                status={pumper ? 'Pumper' : ''} statusColorSchema="yellow"
                actions={pageActions} />

            <Tabs {...tabProps}>
                <Panel>
                    <TabsList>
                        <TabsTrigger value="general">
                            General Information
                        </TabsTrigger>
                        <TabsTrigger value="contacts">
                            Contacts
                        </TabsTrigger>
                        <TabsTrigger value="sales-invoices">
                            Sales Invoices
                        </TabsTrigger>
                        <TabsTrigger value="payments">
                            Payments
                        </TabsTrigger>
                        <TabsTrigger value="overpaid">
                            Overpaid
                        </TabsTrigger>
                    </TabsList>
                </Panel>

                <TabsContent value="general" className="mt-3">
                    <CustomerGeneralStatCards />
                    <div className="grid grid-cols-2 gap-3">
                        <TupleCard isLoading={isLoading} title="Customer Information">
                            <TupleCardLine editableConfig={editableConfigs.customer_name} title="Full Name"
                                value={formik.values.customer_name} />
                            {pumper && <TupleCardLine title="Pumper" onLinkClick={() => { navigate('/app/pumpers/' + pumper) }} type="link" value={pumper} />}
                            <TupleCardLine title="Customer Type" value={customer?.customer_type} />
                            <TupleCardLine title="Customer Group" editableConfig={editableConfigs.customer_group}
                                value={formik.values.customer_group} />
                            <TupleCardLine title="Territory" editableConfig={editableConfigs.territory}
                                value={formik.values.territory} />

                            <TupleCardLine title="Sales Person" editableConfig={editableConfigs.default_sales_partner}
                                value={stringIsEmpty(formik.values.default_sales_partner)} />

                            <TupleCardLine title="Disabled" type="badge"
                                colorSchema={trueFalseColorMapper[formik.values.disabled]}
                                editableConfig={editableConfigs.disabled}
                                value={trueFalseTypoMapper[formik.values.disabled]} />
                            <TupleCardLine title="Outstanding"
                                value={currencyFormatter(customer?.outstanding)} />
                            <TupleCardLine editableConfig={editableConfigs.custom_address} title="Address" value={formik.values.custom_address} />
                            <TupleCardLine editableConfig={editableConfigs.custom_mobile} title="Mobile" value={formik.values.custom_mobile} />
                            <TupleCardLine editableConfig={editableConfigs.tax_id} title="Tax No." value={formik.values.tax_id} />
                            {/* <TupleCardLine
                                editableConfig={editableConfigs.custom_deposited_amount}
                                title="Deposited Amount"
                                value={currencyFormatter(formik.values.custom_deposited_amount)}
                            /> */}
                            <TupleCardLine
                                editableConfig={editableConfigs.payment_terms}
                                title="Payment Terms"
                                value={formik.values?.payment_terms}
                            />
                        </TupleCard>

                        <TupleCard isLoading={isLoading} title="Document Information">
                            <TupleCardLine title="Created On" value={dateFormatter(customer?.creation)} />
                            <TupleCardLine title="Modified On" value={dateFormatter(customer?.modified)} />
                            <TupleCardLine title="Owner" value={customer?.owner} />
                            <TupleCardLine title="Modified By" value={customer?.modified_by} />
                        </TupleCard>
                    </div>

                    <CreditLimitTable />
                </TabsContent>

                <TabsContent value="contacts" className="mt-3">
                    <ContactsTab id={id} />
                </TabsContent>

                <TabsContent value="sales-invoices" className="mt-3">
                    <Panel title="Sales Invoices">
                        <SalesInvoicesListDataTable id={id} />
                    </Panel>
                </TabsContent>

                <TabsContent value="payments" className="mt-3">
                    <div className="mt-3">
                        <Panel title="Payment Entries">
                            <PaymentEntriesListDataTable id={id} />
                        </Panel>
                    </div>
                </TabsContent>

                <TabsContent value="overpaid" className="mt-3">
                    <Panel title="Overpaid Payments">
                        <OverpaidEntriesListDataTable id={id} />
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

const trueFalseTypoMapper: any = {
    0: "No",
    1: "Yes"
}

const trueFalseColorMapper: any = {
    0: "green",
    1: "red"
}

export default ViewCustomerPage
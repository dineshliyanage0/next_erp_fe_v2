import { DropdownOption } from "@/components/common/form-components/types/forms.types";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import TupleCard from "@/components/common/tuple-card/TupleCard.tsx";
import TupleCardLine, { EditableTupleCardLineDropdownProps, EditableTupleCardLineTextProps } from "@/components/common/tuple-card/TupleCardLine.tsx";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog.tsx";
import useDisclosure from "@/components/hooks/useDisclosure";
import { useFormikX } from "@/components/hooks/useFormikX.tsx";
import { useObjChange } from "@/components/hooks/useObjChange.ts";
import { useTabs } from "@/components/hooks/useTabs";
import SalesInvoicesListDataTable from "@/components/pages/pumper/components/SalesInvoicesListDataTable.tsx";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PUMPER } from "@/consts/methods.consts.ts";
import { EMPLOYEE_TAGS, PUMPER_TAGS } from "@/consts/tag.consts.ts";
import { currencyFormatter, dateFormatter, frappeErrorHandlerV2, stringIsEmpty } from "@/utils/utils.ts";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { keyInvalidator, useFrappeGetCall, useFrappePostCall } from "frappe-react-hooks";
import _, { get } from "lodash";
import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";
import CreateEmployeeAccountDialog from "./components/CreateEmployeeAccountDialog";
import CreateExcessPaymentModal from "./components/CreateExcessPaymentModal";
import ExcessPaymentListDataTable from "./components/ExcessPaymentListDataTable";
import OverpaidEntriesListDataTable from "./components/OverpaidEntriesListDataTable";

const ViewPumperPage = () => {
    const { id } = useParams()
    const disclosure = useDisclosure()
    const createEmployeeDisclosure = useDisclosure()

    const tabProps = useTabs("general")
    const swrKey = PUMPER_TAGS.VIEW + id
    const navigate = useNavigate()

    const { showConfirmationDialog } = useConfirmationDialog()

    const { data, isLoading } = useFrappeGetCall(PUMPER.GET_PUMPER, { id }, id ? swrKey : null)
    const { call, loading } = useFrappePostCall(PUMPER.UPDATE_PUMPER)

    const pumper: any = _.get(data, "message", {} as any)
    const employeeAccount = get(pumper, "employee_account", null)
    const status = get(pumper, "status", null)
    const isActivePumper = status === "Active"

    const onUpdateDoc = (values: any) => {
        if (id) {
            toast.promise(call({ id, ...values }), {
                loading: "Updating...",
                error: (error: Error) => {
                    return frappeErrorHandlerV2(error)
                },
                success() {
                    keyInvalidator([PUMPER_TAGS.PUMPER_LIST, swrKey, EMPLOYEE_TAGS.LIST, EMPLOYEE_TAGS.VIEW])
                    return "Pumper details updated successfully";
                }
            });
        } else {
            toast.error("The document id cannot be found")
        }
    }

    const formikX = useFormikX({
        initialValues: {},
        validationSchema: Yup.object({
            nic: Yup.string().matches(/^([0-9]{9}[x|X|v|V]|[0-9]{12})$/, 'Enter valid NIC number')
                .required('NIC is required'),
        }),
        onSubmit: values => showConfirmationDialog({
            onConfirm: () => onUpdateDoc(values),
            description: "Are you sure, You want to update this document?"
        })
    })

    const formik = formikX.formik;

    const { isChanged, setInitialObj } = useObjChange(formik.values)

    useEffect(() => {
        if (!_.isEmpty(data)) {
            const values = {
                full_name: pumper?.full_name,
                first_name: pumper?.first_name,
                last_name: pumper?.last_name,
                address: pumper?.address,
                customer_details: pumper?.customer_details,
                status: pumper?.status,
                nic: pumper?.nic,
                date_joined: pumper?.date_joined
            }
            formik.setValues(values)
            setInitialObj(values)
        }
    }, [JSON.stringify(data)])

    const editableConfigs = {
        date_joined: {
            formikX,
            editable: (status == "Active" || status == "Inactive"),
            name: "date_joined",
            type: "input",
            inputType: "date"
        } as EditableTupleCardLineTextProps,
        first_name: {
            formikX,
            editable: (status == "Active" || status == "Inactive"),
            name: "first_name",
            type: "input",
        } as EditableTupleCardLineTextProps,
        nic: {
            formikX,
            editable: (status == "Active" || status == "Inactive"),
            name: "nic",
            type: "input",
        } as EditableTupleCardLineTextProps,
        last_name: {
            formikX,
            editable: (status == "Active" || status == "Inactive"),
            name: "last_name",
            type: "input",
        } as EditableTupleCardLineTextProps,
        address: {
            formikX,
            editable: (status == "Active" || status == "Inactive"),
            name: "address",
            type: "input",
            inputType: "text"
        } as EditableTupleCardLineTextProps,
        customer_details: {
            formikX,
            name: "customer_details",
            type: "textarea",
        } as EditableTupleCardLineTextProps,
        status: {
            editable: (status == "Active" || status == "Inactive"),
            formikX,
            name: "status",
            type: "dropdown",
            options: STATUS_OPTIONS
        } as EditableTupleCardLineDropdownProps
    }

    const pageActions: PageHeaderActions = [
        {
            text: "Save",
            onClick: formik.submitForm,
            isDisabled: !isChanged,
            buttonVariant: "default"
        },
        {
            text: "Create Employee Account",
            hide: employeeAccount,
            isDisabled: !isActivePumper,
            onClick: () => {
                createEmployeeDisclosure.onOpen()
            },
            buttonVariant: 'default'
        },
        {
            text: "Create Excess Payment",
            isDisabled: !isActivePumper,
            onClick: disclosure.onOpen,
            buttonVariant: "default"
        },
    ]

    const onClickEmployeeId = () => {
        navigate("/app/employee/" + employeeAccount)
    }

    return (
        <>
            <PageHeader
                formik={formik}
                enableBackButton
                title={pumper?.full_name}
                isLoading={loading || isLoading}
                status={get(formik, "values.status", null)}
                statusColorSchema={colorSchema[formik.values?.status]}
                subtitle="Pumper"
                actions={pageActions} />

            <Tabs {...tabProps}>
                <Panel>
                    <TabsList>
                        <TabsTrigger value="general">
                            General Information
                        </TabsTrigger>
                        <TabsTrigger value="overpaid">
                            Overpaid
                        </TabsTrigger>
                    </TabsList>
                </Panel>
                <TabsContent value="general" className="mt-3">
                    <div className="grid grid-cols-2 gap-3">
                        <TupleCard title="Pumper Information" isLoading={loading || isLoading}>
                            <TupleCardLine title="NIC" editableConfig={editableConfigs.nic} value={formik.values.nic} />
                            <TupleCardLine editableConfig={editableConfigs.first_name} title="First Name"
                                value={formik.values.first_name} />

                            <TupleCardLine editableConfig={editableConfigs.last_name} title="Last Name"
                                value={stringIsEmpty(formik.values.last_name)} />

                            <TupleCardLine editableConfig={editableConfigs.address} title="Address"
                                value={stringIsEmpty(formik.values.address)} />

                            <TupleCardLine
                                type="badge"
                                editableConfig={editableConfigs.status}
                                colorSchema={colorSchema[formik.values?.status]}
                                title="Status"
                                value={formik.values?.status} />

                            <TupleCardLine title="Joined Date" editableConfig={editableConfigs.date_joined}
                                value={formik?.values?.date_joined} />
                            <TupleCardLine title="Customer" type="link"
                                onLinkClick={() => navigate(`/app/customer/${pumper?.customer}`)}
                                value={pumper?.customer} />
                            {/* <TupleCardLine title="Pumper Details" editableConfig={editableConfigs.customer_details}
                                value={formik.values.customer_details} /> */}
                            <TupleCardLine type="link" onLinkClick={onClickEmployeeId} title="Employee Account"
                                value={employeeAccount ?? "N/A"} />
                            <TupleCardLine title="Outstanding"
                                value={currencyFormatter(pumper?.outstanding)} />
                        </TupleCard>

                        <TupleCard title="Document Information" isLoading={loading || isLoading}>
                            <TupleCardLine title="Created On" value={dateFormatter(pumper?.creation)} />
                            <TupleCardLine title="Modified On" value={dateFormatter(pumper?.modified)} />
                            <TupleCardLine title="Owner" value={pumper?.owner} />
                            <TupleCardLine title="Modified By" value={pumper?.modified_by} />
                        </TupleCard>
                    </div>

                    <Panel title="Sales Invoices">
                        <SalesInvoicesListDataTable />
                    </Panel>

                    <div className="mt-3">
                        <Panel title="Excess Payments">
                            <ExcessPaymentListDataTable />
                        </Panel>
                    </div>

                    <CreateExcessPaymentModal disclosure={disclosure} />
                    <CreateEmployeeAccountDialog disclosure={createEmployeeDisclosure} />
                </TabsContent>
                <TabsContent value="overpaid" className="mt-3">
                    <Panel title="Overpaid Payments">
                        <OverpaidEntriesListDataTable id={get(pumper, "name", "")} />
                    </Panel>
                </TabsContent>
            </Tabs>
        </>
    )
}

export default ViewPumperPage;

const colorSchema: any = {
    "Active": "green",
    "Inactive": "gray",
    "Suspended": "red",
    "Left": "orange"
}

const STATUS_OPTIONS: DropdownOption[] = [
    {
        label: "Active",
        value: "Active"
    },
    {
        label: "Inactive",
        value: "Inactive"
    },
]
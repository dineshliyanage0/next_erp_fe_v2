import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import TupleCard from "@/components/common/tuple-card/TupleCard.tsx";
import TupleCardLine, {
    EditableTupleCardLineDateProps,
    EditableTupleCardLineDropdownProps,
    EditableTupleCardLineTextProps
} from "@/components/common/tuple-card/TupleCardLine.tsx";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog";
import useDisclosure from "@/components/hooks/useDisclosure";
import { useFormikX } from "@/components/hooks/useFormikX";
import { useObjChange } from "@/components/hooks/useObjChange";
import { useTabs } from "@/components/hooks/useTabs.tsx";
import { htmlSanitizer } from "@/components/libs/libs";
import AssignedEmployeesListDataTable from "@/components/pages/shift/components/AssignedEmployeesListDataTable.tsx";
import CardPaymentsList from "@/components/pages/shift/components/CardPaymentsList.tsx";
import CashPaymentList from "@/components/pages/shift/components/CashPaymentList.tsx";
import CreditPaymentsList from "@/components/pages/shift/components/CreditPaymentsList.tsx";
import OtherSalesInvoicesListDataTable from "@/components/pages/shift/components/OtherSalesInvoicesListDataTable";
import ShiftStatCardGrid from "@/components/pages/shift/components/ShiftStatCardGrid.tsx";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { REPORTS, SHIFT, USER } from "@/consts/methods.consts";
import { docStatusColorSchema, docStatusMapper } from "@/consts/schema.consts";
import { REPORT_TAGS, SHIFT_TAG, WORKSHEET_TAG } from "@/consts/tag.consts";
import { currencyFormatter, customeJsonParser, dateFormatter, stringIsEmpty } from "@/utils/utils";
import { useLocalStorage } from "@uidotdev/usehooks";
import axios from "axios";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { keyInvalidator, useFrappeDeleteDoc, useFrappeGetCall, useFrappePostCall, useFrappeUpdateDoc } from "frappe-react-hooks";
import { get, isEmpty, size } from "lodash";
import moment from "moment";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";
import { InterimPaymentBase } from "./classes/InterimPaymentBase";
import CreateNewInterimPaymentDialog from "./components/CreateNewInterimPaymentDialog";
import InterimPaymentListDataTable from "./components/InterimPaymentListDataTble";
import ShiftSalesInvoicesListDataTable from "./components/ShiftSalesInvoicesListDataTable";
import PumpSummaryTab from "./components/pump-summary-tab/PumpSummaryTab";
import WorkSheetTab from "./components/worksheet-tab/WorkSheetTab";
import ShiftDashboard from "./components/ShiftDashboard";

const otherSalesInvoiceInitialArgs = {
    "args": {
        "limit": 10000,
        "orderBy": {
            "field": "si.creation",
            "order": "desc"
        }
    },
    "swrKey": "other-sales-invoices-count"
}

const shiftSalesInvoiceInitialArgs = {
    "args": {
        "limit": 10000,
        "orderBy": {
            "field": "si.creation",
            "order": "desc"
        }
    },
    "swrKey": "shift-sales-invoice-count"
}

const ViewShiftPage = () => {
    const interimPaymentDisclosure = useDisclosure()
    const { id }: any = useParams()
    const swrKey = SHIFT_TAG.SHIFT + id
    const [storeValue] = useLocalStorage('organization_details', '')
    const url = get(storeValue, 'url', '')
    // const url = 'http://127.0.0.1:8000'
    const navigate = useNavigate();
    const [isPrinting, setIsPrinting] = useState<boolean>(false)
    const tabProps = useTabs("general")
    const { showConfirmationDialog } = useConfirmationDialog();
    const [invoiceTablePayload, setInvoiceTablePayload] = useState({
        other: otherSalesInvoiceInitialArgs, shift: shiftSalesInvoiceInitialArgs
    })

    const { deleteDoc, loading: deleting } = useFrappeDeleteDoc({ invalidateKeys: [SHIFT_TAG.SHIFT_LIST] })
    const { updateDoc, loading: updating } = useFrappeUpdateDoc(
        {
            invalidateKeys: [
                SHIFT_TAG.SHIFT_LIST,
                swrKey,
                SHIFT_TAG.GET_INTERIM_PAYMENTS,
                WORKSHEET_TAG.SHIFT_WS_LIST,
                WORKSHEET_TAG.VIEW
            ]
        })

    const { data: _data, isLoading, mutate, isValidating } = useFrappeGetCall(
        SHIFT.GET_SHIFT, { id }, swrKey
    )

    const { data: otherSalesInvoiceCount }: any = useFrappeGetCall(SHIFT.GET_OTHER_SALES_COUNT,
        { filters: { ...get(invoiceTablePayload, 'other.args') }, id }, get(invoiceTablePayload, 'other.swrKey'), { revalidateIfStale: true });

    const { data: shiftSalesInvoiceCount }: any = useFrappeGetCall(SHIFT.GET_SHIFT_SALES_COUNT,
        { filters: { ...get(invoiceTablePayload, 'shift.args') }, id }, get(invoiceTablePayload, 'shift.swrKey'), { revalidateIfStale: true });

    const { data: ReportSettings } = useFrappeGetCall(REPORTS.GET_REPORT_SETTINGS, {}, REPORT_TAGS.GET_REPORT_SETTINGS)

    const { data: userData } = useFrappeGetCall(USER.GET)

    const { call: amendShiftCall, loading: amending } = useFrappePostCall(SHIFT.AMEND_SHIFT)
    const { call: submitCall, loading: submitting } = useFrappePostCall(SHIFT.SUBMIT_SHIFT)

    const company = get(userData, "message.company", "N/A")
    const isCoopIntegrated = get(ReportSettings, 'message.coop_integrated', undefined)
    const hideFinalReportButton = !ReportSettings || isCoopIntegrated == undefined || isCoopIntegrated == true ? 1 : 0

    const data = get(_data, 'message')
    const isAllowEdit = get(data, 'docstatus') == 0
    const allowedToAmend = get(data, 'allowed_to_amend', 0)
    const allowedToUpdateShiftAssignments = get(data, 'allowed_to_update_shift_assignments', 0)
    const isAmended = get(data, 'amended', 0)
    const showLoading = deleting || updating || isLoading || submitting || amending

    const otherInvoiceCount = get(otherSalesInvoiceCount, 'message', 0)
    const shiftInvoiceCount = get(shiftSalesInvoiceCount, 'message', 0)

    const interimPaymentBase = new InterimPaymentBase()
    interimPaymentBase.setShift(get(data, 'name'));

    const { data: shiftPeriod } = useFrappeGetCall(
        SHIFT.GET_SHIFT_PERIOD, {}, 'shift-period-list'
    );

    const onUpdateDoc = (values: any) => {
        let shiftDate = get(values, 'shift_date', '')
        values["shift_date"] = shiftDate ? moment(shiftDate).format("YYYY-MM-DD") : ''
        if (id) {
            toast.promise(updateDoc("Shift", id, values), {
                loading: 'Saving',
                error: (error: any) => {
                    const serverMessages = get(error, '_server_messages', {})
                    const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                    const message = customeJsonParser(jsonParsedServerMessage, '')

                    keyInvalidator([SHIFT_TAG.SHIFT + id, SHIFT.GET_PUMPS_LIST_FOR_TABS, SHIFT_TAG.GET_PUMP_WISE_TUPLE_CARD_VALUES])

                    return htmlSanitizer(message?.message || error.message || "An error occurred");
                },
                success() {
                    return "Shift updated successfully";
                },
            });
        } else {
            toast.error("The document id cannot be found")
        }
    }

    const formikX = useFormikX({
        initialValues: {},
        validationSchema: Yup.object({
            shift_date: Yup.string().required("Shift date is required"),
            shift_period: Yup.string().required("Shift Period is required"),
        }),
        onSubmit: onUpdateDoc
    })

    const formik = formikX.formik;

    const { isChanged, setInitialObj } = useObjChange(formik.values)

    useEffect(() => {
        if (!isEmpty(data)) {
            const values = {
                shift_date: stringIsEmpty(data?.shift_date),
                shift_period: stringIsEmpty(data?.shift_period),
                shift_period_title: data?.shift_period_title,
                remarks: stringIsEmpty(data?.remarks),
                shift_lines: data?.shift_lines,
                shift_invoice_total: data?.shift_invoice_total,
                cash_receivable_total: data?.cash_receivable_total
            }
            formik.setValues(values)
            setInitialObj(values)
        }
    }, [JSON.stringify(data)])

    const submitHandler = () => {
        toast.promise(submitCall({ id }), {
            loading: 'Submitting...',
            error: (error: any) => {
                const serverMessages = get(error, '_server_messages', {})
                const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                const message = customeJsonParser(jsonParsedServerMessage[0], '')

                if (message?.message == "Please balance all interim payments before submitting the shift") {
                    navigate(`/app/shift/${id}?tab=interim-payments`)
                }

                return htmlSanitizer(message?.message || error.message || "An error occurred")
            },
            success() {
                keyInvalidator([SHIFT_TAG.SHIFT])
                return "Shift has been submitted successfully.";
            },
            finally() {
                return
            },
        });
    }

    const amendHadler = () => {
        toast.promise(amendShiftCall({ id }), {
            loading: 'Canceling...',
            error: (error: any) => {
                const serverMessages = get(error, '_server_messages', {})
                const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                const message = customeJsonParser(jsonParsedServerMessage[0], '')
                return message?.message || "An error occurred";
            },
            success() {
                keyInvalidator([SHIFT_TAG.SHIFT])
                return "Shift has been amend successfully.";
            },
            finally() {
                return
            },
        });
    }

    const cancelHandler = () => {
        toast.promise(updateDoc('Shift', id, { "docstatus": 2 }), {
            loading: 'Canceling...',
            error: (error: any) => {
                const serverMessages = get(error, '_server_messages', {})
                const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                const message = customeJsonParser(jsonParsedServerMessage[0], '')
                return message?.message || "An error occurred";
            },
            success() {
                return "Shift has been cancelled successfully.";
            },
            finally() {
                return
            },
        });
    }

    const deleteHandler = () => {
        toast.promise(deleteDoc('Shift', id,), {
            loading: 'Deleting...',
            error: (error: any) => {
                const serverMessages = get(error, '_server_messages', {})
                const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                const message = customeJsonParser(jsonParsedServerMessage[0], '')
                return htmlSanitizer(message?.message || error.message || "An error occurred")
            },
            success() {
                keyInvalidator([SHIFT_TAG.SHIFT])
                navigate("/app/shift/")
                return "Shift has been deleted successfully.";
            },
            finally() {
            },
        });
    }

    const print = () => {
        setIsPrinting(true)
        toast.promise(axios.post(`${url}/api/method/${SHIFT.PRINT}`, { id }, {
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

    const printWorksheets = () => {
        setIsPrinting(true)
        toast.promise(axios.post(`${url}/api/method/${SHIFT.PRINT_WORKSHEETS}`, { shift: id }, {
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

    const printShiftFinalReport = () => {
        setIsPrinting(true)
        toast.promise(axios.post(`${url}/api/method/${REPORTS.PRINT_DAY_SUMMARY_REPORT}`, { date: get(data, 'shift_date') }, {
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

    const onNewInvoice = () => {
        navigate(`/app/invoice/new?shift_date=${formik.values.shift_date}`);
    }

    const actionByStatus = {
        0: [
            {
                text: isChanged ? 'Save' : 'Submit',
                onClick: isChanged ? formik.submitForm : () => {
                    showConfirmationDialog({
                        title: "Submit Shift",
                        description: "Are you sure you want to submit this shift?",
                        onConfirm: submitHandler
                    })
                },
                buttonVariant: "default"
            },
            {
                text: "Delete",
                hide: isAmended,
                onClick: () => {
                    showConfirmationDialog({
                        title: "Delete Shift",
                        description: "Are you sure you want to delete this shift?",
                        onConfirm: deleteHandler
                    })
                },
                buttonVariant: "destructive"
            },
            {
                text: "New Interim Payment",
                onClick: () => {
                    interimPaymentDisclosure.onOpen();
                },
                buttonVariant: "default"
            },

        ],
        1: [
            {
                text: "Amend",
                hide: !allowedToAmend,
                isDisabled: amending,
                onClick: () => {
                    showConfirmationDialog({
                        title: "Amend Shift",
                        description: "Are you sure you want to amend this shift?",
                        onConfirm: amendHadler
                    })
                },
                buttonVariant: "default"
            },
            {
                text: "Cancel",
                onClick: () => {
                    showConfirmationDialog({
                        title: "Cancel Shift",
                        description: "Are you sure you want to cancel this shift?",
                        onConfirm: cancelHandler
                    })
                },
            },
        ],
        2: [
            {
                text: "Delete",
                hide: isAmended,
                onClick: () => {
                    showConfirmationDialog({
                        title: "Delete Shift",
                        description: "Are you sure you want to delete this shift?",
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
        },
        {
            text: "Print Worksheets",
            onClick: printWorksheets,
            buttonVariant: 'default',
            isDisabled: isPrinting
        },
        {
            text: "Print Final Report",
            onClick: printShiftFinalReport,
            buttonVariant: 'default',
            isDisabled: isPrinting,
            hide: hideFinalReportButton,
        },
        {
            text: "Create New Invoice",
            onClick: onNewInvoice,
            buttonVariant: 'default',
            hide: !(formik.values.shift_date && isAllowEdit)
        }
    ]

    const editableConfigs = {
        shift_date: {
            formikX,
            name: "shift_date",
            editable: isAllowEdit && !isAmended,
            type: "input",
            inputType: "date"
        } as EditableTupleCardLineTextProps,
        remarks: {
            formikX,
            name: "remarks",
            editable: isAllowEdit && !isAmended,
            type: "textarea",
        } as EditableTupleCardLineTextProps,
        shift_period: {
            formikX,
            resolvedValueKeyName: "shift_period_title",
            name: "shift_period",
            editable: isAllowEdit && !isAmended,
            type: "dropdown",
            options: get(shiftPeriod, 'message'),
        } as EditableTupleCardLineDropdownProps,
    }

    return (
        <>
            <CreateNewInterimPaymentDialog base={interimPaymentBase} disclosure={interimPaymentDisclosure} />

            <PageHeader formik={formik} enableBackButton isLoading={showLoading} title={id ? id : ''} subtitle="Shift"
                actions={pageActions} />

            <ShiftStatCardGrid />

            <Tabs {...tabProps}>
                <Panel>
                    <TabsList>
                        <TabsTrigger value="general">
                            General Information
                        </TabsTrigger>
                        <TabsTrigger value="interim-payments">
                            Interim Payments
                        </TabsTrigger>
                        <TabsTrigger value="shift-summery">
                            Shift Summary
                        </TabsTrigger>
                        <TabsTrigger value="pump-summary">
                            Pump Summary
                        </TabsTrigger>
                        <TabsTrigger value="worksheets">
                            Worksheets
                        </TabsTrigger>
                        <TabsTrigger value="dashboard">
                            Dashboard
                        </TabsTrigger>

                    </TabsList>
                </Panel>

                <TabsContent value="general" className="mt-3">
                    <div className="grid grid-cols-2 gap-3">
                        <TupleCard isLoading={showLoading} title="Shift Information">
                            <TupleCardLine title="Shift Number" value={stringIsEmpty(data?.name)} />
                            <TupleCardLine editableConfig={editableConfigs.shift_date} title="Shift Date"
                                value={formik.values.shift_date} />
                            <TupleCardLine editableConfig={editableConfigs.shift_period} title="Shift Period"
                                value={stringIsEmpty(formik.values.shift_period_title)} />
                            <TupleCardLine type="link" onLinkClick={() => {
                                navigate(`/app/stock-reconciliation/${data?.stock_reconciliation}`)
                            }} title="Stock Reconciliation"
                                value={stringIsEmpty(data?.stock_reconciliation)} />
                            <TupleCardLine editableConfig={editableConfigs.remarks} title="Remarks"
                                value={formik.values.remarks} />
                            <TupleCardLine title="Total Invoice Count"
                                value={data?.shift_invoice_count} />
                            <TupleCardLine title="Cash Receivable Total"
                                value={currencyFormatter(formik.values.cash_receivable_total)} />
                        </TupleCard>

                        <TupleCard isLoading={showLoading} title="Document Information">
                            <TupleCardLine type="badge" colorSchema={get(docStatusColorSchema, get(data, 'docstatus'))}
                                title="Document Status"
                                value={get(docStatusMapper, get(data, 'docstatus'))} />
                            <TupleCardLine title="Created On" value={dateFormatter(get(data, 'creation'))} />
                            <TupleCardLine title="Modified On" value={dateFormatter(get(data, 'modified'))} />
                            <TupleCardLine title="Owner" value={get(data, 'owner')} />
                            <TupleCardLine title="Modified By" value={get(data, 'modified_by')} />
                        </TupleCard>
                    </div>

                    <Panel title="Shift Assignments">
                        <AssignedEmployeesListDataTable
                            allowGenerateSi={!isChanged}
                            isAllowEdit={isAllowEdit}
                            isAmended={isAmended}
                            isLoading={(showLoading || isValidating)}
                            formik={formik}
                            mutate={mutate}
                            allowedToUpdateShiftAssignments={allowedToUpdateShiftAssignments}
                        />
                    </Panel>

                    <Panel topPadding title="Sales Invoices">
                        <Tabs defaultValue="OI">
                            <TabsList className="p-0">
                                <TabsTrigger value="OI">Other Invoices ({otherInvoiceCount})</TabsTrigger>
                                <TabsTrigger value="SI">Shift Invoices ({shiftInvoiceCount})</TabsTrigger>
                            </TabsList>
                            <TabsContent value="SI">
                                <ShiftSalesInvoicesListDataTable setInvoiceTablePayload={setInvoiceTablePayload} isLoading={showLoading} allowEdit={isAllowEdit} />
                            </TabsContent>
                            <TabsContent value="OI">
                                <OtherSalesInvoicesListDataTable setInvoiceTablePayload={setInvoiceTablePayload} isLoading={showLoading} />
                            </TabsContent>
                        </Tabs>
                    </Panel>
                </TabsContent>

                <TabsContent value="interim-payments">
                    <Panel topPadding title="Interim Payments">
                        <InterimPaymentListDataTable />
                    </Panel>
                </TabsContent>

                <TabsContent value="shift-summery" className="mt-3">
                    <div className="mb-3">
                        <CreditPaymentsList />
                    </div>
                    <div className="mb-3">
                        <CashPaymentList />
                    </div>
                    <CardPaymentsList />
                </TabsContent>

                <TabsContent value="pump-summary">
                    <PumpSummaryTab />
                </TabsContent>

                <TabsContent value="worksheets">
                    <WorkSheetTab shiftDocstatus={get(data, 'docstatus')} />
                </TabsContent>

                <TabsContent value="dashboard">
                    <ShiftDashboard id={id} />
                </TabsContent>
            </Tabs>
        </>
    )
}

export default ViewShiftPage

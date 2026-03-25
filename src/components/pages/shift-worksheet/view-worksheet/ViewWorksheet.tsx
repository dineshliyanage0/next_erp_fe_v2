import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader";
import { Panel } from "@/components/common/panel/Panel";
import TupleCard from "@/components/common/tuple-card/TupleCard";
import TupleCardLine, { EditableTupleCardLineDateProps, EditableTupleCardLineSearchableSelectProps } from "@/components/common/tuple-card/TupleCardLine";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog";
import useDisclosureState from "@/components/hooks/useDisclosureState";
import { useFormikX } from "@/components/hooks/useFormikX";
import { useObjChange } from "@/components/hooks/useObjChange";
import { useSwrKey } from "@/components/hooks/useSwrKey";
import { htmlSanitizer } from "@/components/libs/libs";
import { Separator } from "@/components/ui/separator";
import { SHIFT, WORKSHEET } from "@/consts/methods.consts";
import { docStatusColorSchema, docStatusMapper } from "@/consts/schema.consts";
import { WORKSHEET_TAG } from "@/consts/tag.consts";
import { customeJsonParser, dateFormatter, frappeErrorHandler } from "@/utils/utils";
import { useLocalStorage } from "@uidotdev/usehooks";
import axios from "axios";
import { keyInvalidator, useFrappeDeleteDoc, useFrappeGetCall, useFrappeUpdateDoc } from "frappe-react-hooks";
import { get } from "lodash";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";
import AddOtherSalesLineModal from "./components/AddOtherSalesLineModal";
import AddPumpAssignLineModal from "./components/AddPumpAssignLineModal";
import AddWorksheetLineModal from "./components/AddWorksheetLineModal";
import OtherSalesLinesTable from "./components/OtherSalesLinesTable";
import PumpAssignmentsTable from "./components/PumpAssignmentsTable";
import WorksheetLinesTable from "./components/WorkSheetLinesTable";

const ViewWorksheet = () => {
    const { id }: any = useParams()
    const navigate = useNavigate();
    const { showConfirmationDialog } = useConfirmationDialog();
    const [isPrinting, setIsPrinting] = useState(false)
    const [storeValue] = useLocalStorage('organization_details', '')

    const url = get(storeValue, 'url', '')
    // const url = 'http://127.0.0.1:8000/'

    const swrKey: any = useSwrKey(WORKSHEET_TAG.VIEW, id)

    const addWorksheetLineDisclosure = useDisclosureState()
    const addPumpLineDisclosure = useDisclosureState()
    const addOtherSalesLineDisclosure = useDisclosureState()

    const { deleteDoc, loading: deleting } = useFrappeDeleteDoc({ invalidateKeys: [swrKey] })
    const { updateDoc, loading: updating } = useFrappeUpdateDoc({ invalidateKeys: [swrKey] })

    const { data: _data, isLoading, isValidating } = useFrappeGetCall(
        WORKSHEET.GET_SHIFT_WORKSHEET, { id }, swrKey
    )

    const data = get(_data, 'message', {})
    const pumper = get(_data, 'message.pumper', '')
    // const shift = get(_data, 'message.shift', '')
    const worksheetLines = get(data, 'shift_worksheet_lines', [])
    const pumpAssignmentLines = get(data, 'worksheet_pump_assignment', [])
    const loading = isLoading || isValidating
    const docstatus = get(data, 'docstatus')

    const formikX = useFormikX({
        initialValues: {},
        validationSchema: Yup.object({
            pumper: Yup.string().required("Pumper is required"),
            posting_date: Yup.string().required("Posting Date is required"),
        }),
        onSubmit: (values) => {
            toast.promise(updateDoc('Shift Worksheet', id, {
                pumper: get(values, 'pumper'),
                cash_received: get(values, "cash_received"),
                posting_date: get(values, 'posting_date')
            }), {
                loading: 'Updating...',
                error: (error: any) => {
                    const serverMessages = get(error, '_server_messages', {})
                    const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                    const message = customeJsonParser(jsonParsedServerMessage[0], '')
                    return htmlSanitizer(message?.message || error.message || "An error occurred");
                },
                success(response) {
                    keyInvalidator([swrKey, WORKSHEET_TAG.SHIFT_WS_LIST, WORKSHEET_TAG.LIST, WORKSHEET_TAG.ASSIGN_WORKSHEET_LIST_TABLE])
                    return "Worksheet has been updated successfully.";
                },
                finally() {
                    return
                },
            });
        }
    })

    const formik = formikX.formik;
    const postingDate = get(formik, 'values.posting_date')

    const { isChanged, setInitialObj } = useObjChange({
        "pumper": get(formik, 'values.pumper'),
        "pumper_name": get(formik, 'values.pumper_name'),
        "posting_date": get(formik, 'values.posting_date'),
        // "shift": get(formik, 'values.shift'),
    })

    useEffect(() => {
        formik.setValues({ ...data, cash_received: get(data, 'cash_received') || 0.00 })
        setInitialObj({
            "pumper": pumper,
            "pumper_name": get(data, 'pumper_name'),
            "posting_date": get(data, 'posting_date'),
            // "shift": get(data, 'shift'),
        })
    }, [JSON.stringify(data)])


    const printWorksheets = () => {
        setIsPrinting(true)

        toast.promise(axios.post(`${url}/api/method/${SHIFT.PRINT_WORKSHEETS_V2}`, { lines: [id] }, {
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

    const pageActions: PageHeaderActions = [
        {
            text: 'Save',
            onClick: formik.submitForm,
            isDisabled: deleting || loading,
            hide: !isChanged || docstatus != 0,
            buttonVariant: "default"
        },
        {
            text: "Submit",
            isDisabled: updating || loading,
            hide: [1, 2].includes(docstatus) || isChanged,
            onClick: () => {
                showConfirmationDialog({
                    title: "Submit Worksheet",
                    description: "Are you sure you want to submit this worksheet?",
                    onConfirm: submitHandler
                })
            },
            buttonVariant: "default"
        },
        {
            text: "Cancel",
            hide: docstatus != 1,
            onClick: () => {
                showConfirmationDialog({
                    title: "Cancel Worksheet",
                    description: "Are you sure you want to cancel this worksheet?",
                    onConfirm: cancelDocHandler
                })
            },
            buttonVariant: "destructive"
        },
        {
            text: "Delete",
            isDisabled: updating || loading,
            hide: docstatus == 1,
            onClick: () => {
                showConfirmationDialog({
                    title: "Delete Worksheet",
                    description: "Are you sure you want to delete this worksheet?",
                    onConfirm: deleteDocHandler
                })
            },
            buttonVariant: "destructive"
        },
        {
            text: "Print Worksheet",
            isDisabled: isPrinting || loading,
            onClick: printWorksheets,
            buttonVariant: "default"
        },
    ]

    const editableConfigs = {
        pumper: {
            formikX,
            name: "pumper",
            label: "Pumper",
            editable: docstatus == 0,
            type: "searchable",
            methodBody: {},
            swrConfig: { revalidateIfStale: true },
            method: WORKSHEET.GET_PUMPERS,
            swrKey: WORKSHEET_TAG.GET_PUMPER_DD,
            resolvedValueKeyName: 'pumper_name',
        } as EditableTupleCardLineSearchableSelectProps,

        posting_date: {
            formikX,
            name: "posting_date",
            label: "Posting Date",
            type: 'date',
            editable: docstatus == 0,
        } as EditableTupleCardLineDateProps
    }

    const deleteDocHandler = () => {
        toast.promise(deleteDoc('Shift Worksheet', id), {
            loading: 'deleting...',
            error: (error: any) => {
                return frappeErrorHandler(error)
            },
            success(response) {
                keyInvalidator([swrKey, WORKSHEET_TAG.SHIFT_WS_LIST, WORKSHEET_TAG.LIST, WORKSHEET_TAG.VIEW])
                navigate(`/app/shift-worksheet`, { replace: true })
                return "Worksheet has been deleted successfully.";
            },
            finally() {
                return
            },
        });
    }

    const cancelDocHandler = () => {
        toast.promise(updateDoc('Shift Worksheet', id, { docstatus: 2 }), {
            loading: 'cancelling...',
            error: (error: any) => {
                return frappeErrorHandler(error)
            },
            success(response) {
                keyInvalidator([swrKey, WORKSHEET_TAG.SHIFT_WS_LIST])
                // navigate(`/app/shift/${shift}?tab=worksheets`, { replace: true })
                return "Worksheet has been canceled successfully.";
            },
            finally() {
                return
            },
        });
    }

    const submitHandler = () => {
        toast.promise(updateDoc('Shift Worksheet', id, { docstatus: 1 }), {
            loading: 'cancelling...',
            error: (error: any) => {
                return frappeErrorHandler(error)
            },
            success(response) {
                keyInvalidator([swrKey, WORKSHEET_TAG.SHIFT_WS_LIST, WORKSHEET_TAG.LIST])
                return "Worksheet has been submitted successfully.";
            },
            finally() {
                return
            },
        });
    }

    const worksheePanelAction = [
        ...docstatus == 0 ? [{
            text: 'Add Line',
            onClick: () => addWorksheetLineDisclosure.onOpen(worksheetLines),
        }] : []
    ]

    const pumpPanelAction = [
        ...docstatus == 0 ? [{
            text: 'Add Line',
            onClick: () => addPumpLineDisclosure.onOpen(pumpAssignmentLines),
        }] : []
    ]

    const otherSalesAction = [
        ...docstatus == 0 ? [{
            text: 'Add Line',
            onClick: () => addOtherSalesLineDisclosure.onOpen(get(formik, 'values.other_sales', [])),
        }] : []
    ]


    return (
        <>
            <PageHeader formik={formik} enableBackButton isLoading={loading} title={id ? id : ''} subtitle="Worksheet"
                actions={pageActions} />
            <div className="grid grid-cols-2 gap-3">
                <TupleCard title="General Information" isLoading={isLoading || loading || deleting}>
                    <TupleCardLine type="link" onLinkClick={() => navigate(`/app/pumpers/${get(formik, 'values.pumper')}`)} editableConfig={editableConfigs.pumper} title="Pumper" value={get(formik, 'values.pumper_name')} />
                    <TupleCardLine editableConfig={editableConfigs.posting_date} title="Posting Date" value={get(formik, 'values.posting_date')} />
                    <DocumentTotalsComponent data={data} />
                </TupleCard>

                <TupleCard title="Document Information" isLoading={isLoading || loading || deleting}>
                    <TupleCardLine type="badge" colorSchema={get(docStatusColorSchema, get(data, 'docstatus'))}
                        title="Document Status" value={get(docStatusMapper, get(data, 'docstatus'))} />
                    <TupleCardLine title="Created On" value={dateFormatter(data?.creation)} />
                    <TupleCardLine title="Modified On" value={dateFormatter(data?.modified)} />
                    <TupleCardLine title="Owner" value={data?.owner} />
                    <TupleCardLine title="Modified By" value={data?.modified_by} />
                </TupleCard>
            </div>
            <div className="mb-3">
                <Panel actions={pumpPanelAction} title={"Pump Assignments"}>
                    <PumpAssignmentsTable docstatus={docstatus} id={id} swrKey={swrKey} lines={pumpAssignmentLines} postingDate={postingDate} />
                </Panel>
            </div>
            <div className="mb-3">
                <Panel actions={otherSalesAction} title={"Other Sales"}>
                    <OtherSalesLinesTable parentFormik={formik} id={id} swrKey={swrKey} />
                </Panel>
            </div>
            <Panel actions={worksheePanelAction} title={"Payments"}>
                <WorksheetLinesTable docstatus={docstatus} lines={worksheetLines} id={id} swrKey={swrKey} />
            </Panel>
            <AddWorksheetLineModal disclosure={addWorksheetLineDisclosure} id={id} swrKey={swrKey} />
            <AddPumpAssignLineModal disclosure={addPumpLineDisclosure} id={id} swrKey={swrKey} postingDate={postingDate} />
            <AddOtherSalesLineModal parentFormik={formik} disclosure={addOtherSalesLineDisclosure} id={id} swrKey={swrKey} posting_date />
        </>
    )
}

export default ViewWorksheet


const DocumentTotalsComponent: React.FC<any> = ({ data }) => {
    const [summary, setSummary] = useState<any>({
        modWisePayments: {},
        totalPumped: "LKR 0.00",
        totalOtherSales: "LKR 0.00",
        netAmount: "LKR 0.00",
        totalRec: "LKR 0.00",
    });

    useEffect(() => {
        const worksheetLines = get(data, "shift_worksheet_lines", [])
        const pumpAssignmentLines = get(data, "worksheet_pump_assignment", [])
        const otherSalesLines = get(data, "other_sales", [])

        let totalPumped = 0;
        let netAmount = 0;
        let totalOtherSales = 0

        const modWisePayments: Record<string, string> = {};

        const uniqueMods = Array.from(new Set(worksheetLines.map((item: any) => item.type)));

        uniqueMods.forEach((mod: any) => {
            const value = worksheetLines
                .filter((line: any) => line.type === mod)
                .reduce((sum: number, line: any) => sum + (line.total || 0), 0);
            modWisePayments[mod] = moneyFormatter(value);
        });

        netAmount = worksheetLines.reduce((sum: number, line: any) => sum + (line.total || 0), 0);
        totalPumped = pumpAssignmentLines.reduce((sum: number, line: any) => sum + (line.line_total || 0), 0);
        totalOtherSales = otherSalesLines.reduce((sum: number, line: any) => sum + (line.line_total || 0), 0);

        const totalRec = (totalPumped + totalOtherSales) - netAmount;

        setSummary({
            modWisePayments,
            totalPumped: moneyFormatter(totalPumped),
            totalOtherSales: moneyFormatter(totalOtherSales),
            netAmount: moneyFormatter(netAmount),
            totalRec: moneyFormatter(totalRec),
        });
    }, [data]);

    return (
        <>
            <TupleCardLine title="Pumped Total" value={summary.totalPumped} />
            <Separator />
            <TupleCardLine title="Total Other Sales" value={summary.totalOtherSales} />
            <Separator />
            {Object.entries(summary.modWisePayments).map(([mod, value]: any, index) => (
                <React.Fragment key={`mod-${index}`}>
                    <TupleCardLine title={mod} value={value} />
                    <Separator />
                </React.Fragment>
            ))}
            <TupleCardLine title="Net Amount" value={summary.netAmount} />
            <Separator />
            <TupleCardLine title="Total Receivable" value={summary.totalRec} />
        </>
    );
};


const moneyFormatter = (amount: number) =>
    new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "LKR",
    }).format(amount);
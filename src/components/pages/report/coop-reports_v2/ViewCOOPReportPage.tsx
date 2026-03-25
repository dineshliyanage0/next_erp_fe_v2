import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel";
import TupleCard from "@/components/common/tuple-card/TupleCard.tsx";
import TupleCardLine, { EditableTupleCardLineDropdownProps } from "@/components/common/tuple-card/TupleCardLine.tsx";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog";
import { useFormikX } from "@/components/hooks/useFormikX";
import { useObjChange } from "@/components/hooks/useObjChange";
import { htmlSanitizer } from "@/components/libs/libs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/Alert";
import { COOP_REPORTS, COOP_REPORTS_V2 } from "@/consts/methods.consts";
import { COOP_REPORT_TAGS, COOP_REPORT_V2_TAGS } from "@/consts/tag.consts";
import { customeJsonParser, dateFormatter, stringIsEmpty } from "@/utils/utils";
import { useLocalStorage } from "@uidotdev/usehooks";
import axios from "axios";
import { keyInvalidator, useFrappeDeleteDoc, useFrappeGetDoc, useFrappePostCall, useFrappeUpdateDoc } from "frappe-react-hooks";
import { get, isEmpty } from "lodash";
import { AlertCircle, Loader } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

const STATUS_COLOR_SCHEMA: any = {
    0: "yellow",
    1: "green",
    2: "red"
}

const STATUS_MAPPER: any = {
    0: "Draft",
    1: "Submitted",
    2: "Cancelled"
}

const ViewCOOPReportPage = () => {
    const { id } = useParams()
    const [storeValue] = useLocalStorage('organization_details', '')

    const url = get(storeValue, 'url', '')
    // const url = 'http://127.0.0.1:8005'
    const [blobUrl, setBlobUrl] = useState("");

    const [isPrinting, setIsPrinting] = useState(false)

    const navigate = useNavigate()
    const swrKey = COOP_REPORT_V2_TAGS.VIEW + id

    const { showConfirmationDialog } = useConfirmationDialog()

    const { deleteDoc, loading: deleting } = useFrappeDeleteDoc()
    const { updateDoc, loading: submitting } = useFrappeUpdateDoc()
    const { call: updateCall, loading: updating } = useFrappePostCall(COOP_REPORTS_V2.UPDATE)
    const { call: regenerate, loading: regenerating } = useFrappePostCall(COOP_REPORTS_V2.REGENERATE_REPORT)
    const { data, isLoading }: any = useFrappeGetDoc("COOP Form Report V2", id as string, swrKey)

    const loading = isLoading || submitting || updating || regenerating
    const status = get(data, 'docstatus')

    const pdfCallerFunction = async () => {
        if (status == 2) return

        const blobURL: any = await call()

        setBlobUrl(blobURL)
        return () => {
            URL.revokeObjectURL(blobURL);
        };
    }

    useEffect(() => { pdfCallerFunction() }, [])

    const onUpdateDoc = (values: any) => {
        if (id) {
            toast.promise(updateCall(values), {
                loading: 'Saving...',
                error: (error: any) => {
                    const serverMessages = get(error, '_server_messages', {})
                    const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                    const message = customeJsonParser(jsonParsedServerMessage, '')

                    return htmlSanitizer(message?.message || error.message || "An error occurred");
                },
                success() {
                    keyInvalidator([swrKey])
                    return "Report updated successfully";
                },
                finally() {
                    pdfCallerFunction()
                }
            });
        } else {
            toast.error("The document is not found")
        }
    }

    const formikX = useFormikX({
        initialValues: {},
        onSubmit: onUpdateDoc
    })

    const formik = formikX.formik;
    const { isChanged, setInitialObj } = useObjChange(formik.values)

    useEffect(() => {
        if (!isEmpty(data)) {
            const values = {
                report_category: stringIsEmpty(data?.report_category),
                name: stringIsEmpty(data?.name)
            }
            formik.setValues(values)
            setInitialObj(values)
        }
    }, [JSON.stringify(data)])

    const editableConfigs = {
        report_category: {
            formikX,
            name: "report_category",
            editable: true,
            type: "dropdown",
            options: [{ value: "Fuel", label: "Fuel" }, { value: "Other", label: "Other" }],
        } as EditableTupleCardLineDropdownProps,
    }

    const onDeleteDoc = () => {
        if (id) {
            toast.promise(deleteDoc("COOP Form Report", id), {
                loading: "Deleting...",
                error: (error: any) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success() {
                    keyInvalidator([COOP_REPORT_TAGS.VIEW, `${COOP_REPORT_TAGS.GET_FORM_REPORT_LIST + "-" + get(data, 'report_type')}`, COOP_REPORT_TAGS.VIEW])
                    navigate(-1);
                    return "The report is deleted successfully";
                },
            });
        } else {
            toast.error("The document id cannot be found")
        }
    }

    const onSubmit = () => {
        if (id) {
            toast.promise(updateDoc("COOP Form Report V2", id, { docstatus: 1 }), {
                loading: "Submitting...",
                error: (error: any) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success() {
                    keyInvalidator([swrKey])
                    return "The report is submitted successfully";
                },
                finally() {
                    pdfCallerFunction()
                }
            });
        } else {
            toast.error("The document id cannot be found")
        }
    }

    const onCancelHandler = () => {
        if (id) {
            toast.promise(updateDoc("COOP Form Report V2", id, {
                docstatus: 2
            }), {
                loading: "Canceling...",
                error: (error: any) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success() {
                    keyInvalidator([COOP_REPORT_TAGS.VIEW, `${COOP_REPORT_TAGS.GET_FORM_REPORT_LIST + "-" + get(data, 'report_type')}`, COOP_REPORT_TAGS.VIEW])
                    return 'COOP form report has been canceled';
                },
                finally() {
                    setBlobUrl("")
                }
            });
        } else {
            toast.error("The document id cannot be found")
        }
    }

    const regenerateHandler = () => {
        if (id) {
            toast.promise(regenerate({
                id
            }), {
                loading: "Regenerating...",
                error: (error: any) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success() {
                    keyInvalidator([COOP_REPORT_TAGS.VIEW, `${COOP_REPORT_TAGS.GET_FORM_REPORT_LIST + "-" + get(data, 'report_type')}`, COOP_REPORT_TAGS.VIEW])
                    return 'COOP form report has been regenerated';
                },
                finally() {
                    pdfCallerFunction()
                }
            });
        } else {
            toast.error("The document id cannot be found")
        }
    }

    const actions = [
        {
            text: isChanged ? 'Save' : 'Submit',
            onClick: isChanged ? formik.submitForm : () => {
                showConfirmationDialog({
                    title: "Submit Report",
                    description: "Are you sure you want to submit this report?",
                    onConfirm: onSubmit
                })
            },
            buttonVariant: "default"
        },
        {
            text: 'Regenerate',
            onClick: () => {
                showConfirmationDialog({
                    title: "Regenerate Report",
                    description: "Are you sure you want to regenerate this report?",
                    onConfirm: regenerateHandler
                })
            },
            hide: isChanged || status == 1 || status == 2,
            buttonVariant: "default"
        },

        // {
        //     text: "Delete",
        //     onClick: () => {
        //         showConfirmationDialog({
        //             title: "Delete Report",
        //             description: "Are you sure you want to delete this report?",
        //             onConfirm: onDeleteDoc
        //         })
        //     },
        //     buttonVariant: "destructive"
        // },

    ]
    // 2: [
    //     {
    //         text: "Delete",
    //         onClick: () => {
    //             showConfirmationDialog({
    //                 title: "Delete Report",
    //                 description: "Are you sure you want to delete this report?",
    //                 onConfirm: onDeleteDoc
    //             })
    //         },
    //         buttonVariant: "destructive"
    //     },
    // ]


    const pageActions: PageHeaderActions = [
        {
            text: 'Save',
            onClick: formik.submitForm,
            buttonVariant: "default",
            isLoading: updating,
            isDisabled: loading,
            hide: !isChanged
        },
        {
            text: 'Submit',
            onClick: () => {
                showConfirmationDialog({
                    title: "Submit Report",
                    description: "Are you sure you want to submit this report?",
                    onConfirm: onSubmit
                })
            },
            isLoading: submitting,
            isDisabled: loading,
            hide: isChanged || status != 0,
            buttonVariant: "default"
        },
        {
            text: 'Regenerate',
            onClick: () => {
                showConfirmationDialog({
                    title: "Regenerate Report",
                    description: "Are you sure you want to regenerate this report?",
                    onConfirm: regenerateHandler
                })
            },
            hide: isChanged || status == 1 || status == 2,
            isDisabled: loading,
            buttonVariant: "default"
        },
        {
            text: "Cancel",
            onClick: () => {
                showConfirmationDialog({
                    title: "Cancel Report",
                    description: "Are you sure you want to cancel this report?",
                    onConfirm: onCancelHandler
                })
            },
            isLoading: submitting,
            isDisabled: loading,
            hide: status != 1
        },
    ]

    const call = async () => {
        setIsPrinting(true)
        try {
            const response: any = await axios.post(`${url}/api/method/${COOP_REPORTS_V2.PRINT}`, { id }, { responseType: "blob", withCredentials: true })
            return URL.createObjectURL(response.data);
        }
        catch (error: any) {
            if (error?.response) {
                if (error.response.data instanceof Blob) {
                    try {
                        let errorMessage = await error.response.data.text();
                        // errorMessage = errorMessage ? get(get(customeJsonParser(get(customeJsonParser(errorMessage),'_server_messages')),["0"])
                        // let err_msg =  errorMessage ? customeJsonParser(errorMessage)["message"]
                        // toast.error('Failed to retrieve the PDF');
                    } catch (blobError) {
                        console.error("Failed to parse blob:", blobError);
                    }
                } else {
                    console.error("Unexpected error response:", error.response.data);
                }
            } else {
                console.error("Network or other error:", error);
            }
        }
        finally {
            setIsPrinting(false)
        }
    }

    const is15or16B = get(data, 'report_type') == 'F-15' || get(data, 'report_type') == 'F-16B' || get(data, 'report_type') == 'F-17'

    return (
        <>
            <PageHeader
                enableBackButton
                isLoading={isLoading}
                title={id ? id : ''}
                subtitle={`${get(data, 'report_type')} Report`}
                actions={pageActions} />

            <div className="grid grid-cols-2 gap-3">
                <TupleCard isLoading={isLoading} title="Pump Information">
                    <TupleCardLine title="Report Date" value={get(data, 'report_date')} />
                    <TupleCardLine
                        type="link"
                        onLinkClick={() => {
                            navigate(`/app/stock-reconciliation/${get(data, 'floor_stock_reconciliation')}`)
                        }}
                        title="Start Reconciliation"
                        value={get(data, 'floor_stock_reconciliation')} />
                    <TupleCardLine
                        type="link"
                        onLinkClick={() => {
                            navigate(`/app/stock-reconciliation/${get(data, 'ceiling_stock_reconciliation')}`)
                        }}
                        title="End Reconciliation"
                        value={get(data, 'ceiling_stock_reconciliation', 'N/A') || 'N/A'} />
                    <TupleCardLine title="Start Date & Time" value={dateFormatter(get(data, 'start_date_time'))} />
                    <TupleCardLine title="End Date & Time" value={dateFormatter(get(data, 'end_date_time'))} />
                </TupleCard>

                <TupleCard isLoading={isLoading} title="Document Information">
                    <TupleCardLine type="badge" colorSchema={STATUS_COLOR_SCHEMA[status as any]} title="Document Status" value={STATUS_MAPPER[status]} />
                    <TupleCardLine title="Created On" value={dateFormatter(get(data, 'creation'))} />
                    <TupleCardLine title="Modified On" value={dateFormatter(get(data, 'modified'))} />
                    <TupleCardLine title="Owner" value={get(data, 'owner')} />
                    <TupleCardLine title="Modified By" value={get(data, 'modified_by')} />
                </TupleCard>
            </div>
            {is15or16B && (
                <div className="grid grid-cols-2 gap-3">
                    <TupleCard isLoading={isLoading} title="F-15/F-16B/F-17 Information">
                        <TupleCardLine title="Report Category" value={formik.values.report_category} editableConfig={editableConfigs.report_category} />
                    </TupleCard>
                </div>
            )}

            <Panel title="Report Preview">
                {!loading && !isPrinting ? (
                    <PdfViewPanel blobUrl={blobUrl} status={status} />
                ) : (
                    <div className="flex justify-center items-center h-64">
                        <Loader className="mr-2 h-4 w-4 animate-spin" />
                    </div>
                )}
            </Panel>
        </>
    )
}

export default ViewCOOPReportPage

const PdfViewPanel = ({ blobUrl, status }: any) => {

    if (status == 2) {
        return (
            <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle className=" font-bold">Error</AlertTitle>
                <AlertDescription>
                    Unable to print cancel reports.
                </AlertDescription>
            </Alert>
        )
    }

    if (!blobUrl) {
        return (
            <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle className=" font-bold">Warning</AlertTitle>
                <AlertDescription>
                    There was a problem loading the PDF file
                </AlertDescription>
            </Alert>
        )
    }

    return (
        <>
            <object
                data={blobUrl}
                type="application/pdf"
                width="100%"
                height="800"
            ></object>
        </>
    )

}
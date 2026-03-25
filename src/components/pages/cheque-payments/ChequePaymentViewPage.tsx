import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import TupleCard from "@/components/common/tuple-card/TupleCard.tsx";
import TupleCardLine, {
    EditableTupleCardLineDropdownProps
} from "@/components/common/tuple-card/TupleCardLine.tsx";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog.tsx";
import { useFormikX } from "@/components/hooks/useFormikX.tsx";
import { useObjChange } from "@/components/hooks/useObjChange.ts";
import { useSwrKey } from "@/components/hooks/useSwrKey";
import { CHEQUE_PAYMENTS } from "@/consts/methods.consts.ts";
import { docStatusColorSchema, docStatusMapper } from "@/consts/schema.consts";
import { CHEQUE_PAYMENTS_TAGS, PAYMENT_ENTRY_TAG } from "@/consts/tag.consts.ts";
import { currencyFormatter, dateFormatter, frappeErrorHandlerV2, stringIsEmpty } from "@/utils/utils.ts";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { keyInvalidator, useFrappeGetCall, useFrappeUpdateDoc } from "frappe-react-hooks";
import _ from "lodash";
import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";

const ChequePaymentViewPage = () => {

    const { id } = useParams()
    const navigate = useNavigate()

    const swrKey = id ? useSwrKey(CHEQUE_PAYMENTS_TAGS.VIEW, [id]) : null

    const { showConfirmationDialog, hideConfirmationDialog } = useConfirmationDialog()

    const { data: _data, isLoading } = useFrappeGetCall(CHEQUE_PAYMENTS.GET, { id }, id ? swrKey : null)
    const { updateDoc } = useFrappeUpdateDoc()

    const data = _.get(_data, "message", {})
    const isEditable = _.get(data, "docstatus") == 0

    const onUpdateDoc = (values: any) => {
        if (id) {
            toast.promise(updateDoc("Cheque Payments", id, values), {
                loading: "Updating...",
                error: (error: Error) => {
                    return frappeErrorHandlerV2(error)
                },
                success(res) {

                    keyInvalidator([swrKey as any, CHEQUE_PAYMENTS_TAGS.LIST, PAYMENT_ENTRY_TAG.LIST, 'paymentEntry'])
                    return "Cheque payments updated successfully";
                }
            });
        } else {
            toast.error("The document id cannot be found")
        }
    }

    const formikX = useFormikX({
        initialValues: {},
        validationSchema: Yup.object({
            status: Yup.string()
                .required("Satatus is required")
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
                status: data?.status,
                clearance_date: data?.clearance_date
            }
            formik.setValues(values)
            setInitialObj(values)
        }
    }, [JSON.stringify(data)])


    const submitHander = () => showConfirmationDialog({
        onConfirm: () => onUpdateDoc({ docstatus: 1 }),
        description: "Are you sure, You want to submit this document?"
    })

    const cancelHander = () => showConfirmationDialog({
        onConfirm: () => onUpdateDoc({ docstatus: 2 }),
        description: "Are you sure, You want to cancel this document?"
    })


    const editableConfigs = {
        status: {
            formikX,
            name: "status",
            editable: isEditable,
            options: CHEQUE_STATUS,
            type: "dropdown",
        } as EditableTupleCardLineDropdownProps,
    }

    const pageActions: PageHeaderActions = [
        {
            text: "Save",
            onClick: formik.submitForm,
            isDisabled: !isEditable,
            hide: !isChanged || data?.docstatus !== 0,
            buttonVariant: "default"
        },
        {
            text: "Submit",
            onClick: submitHander,
            isDisabled: !isEditable,
            hide: isChanged || !(data?.docstatus == 0),
            buttonVariant: "default"
        },
    ]

    return (
        <>
            <PageHeader formik={formik} enableBackButton isLoading={isLoading} title={data?.name} subtitle="Cheque Payments"
                status={docStatusMapper[data?.docstatus]} statusColorSchema={docStatusColorSchema[data?.docstatus]}
                actions={pageActions} />

            <div className="grid grid-cols-2 gap-3">
                <TupleCard isLoading={isLoading} title="Cheque Information">
                    <TupleCardLine
                        title="Posting Date"
                        value={data?.posting_date}
                    />
                    <TupleCardLine
                        editableConfig={editableConfigs.status}
                        title="Status"
                        type="badge"
                        colorSchema={CHEQU_STATUS_COLOUR_MAPPER[data?.status]}
                        value={formik.values.status}
                    />

                    <TupleCardLine
                        title="Party Type"
                        value={data?.party_type}
                    />

                    <TupleCardLine
                        title="Party Name"
                        value={data?.party_name}
                    />

                    <TupleCardLine
                        title="Payment Type"
                        value={data.payment_type}
                    />
                    <TupleCardLine title="Amount"
                        value={currencyFormatter(data?.amount)}
                    />

                    <TupleCardLine
                        title="Cheque/Reference No"
                        value={stringIsEmpty(data?.reference_no)}
                    />

                    <TupleCardLine
                        title="Cheque/Reference Date"
                        value={data?.reference_date} />

                    <TupleCardLine
                        title="Clearance Date"
                        value={stringIsEmpty(data.clearance_date)} />

                    <TupleCardLine
                        title="Payment Entry"
                        type="link"
                        onLinkClick={() => navigate(`/app/payment-entry/${data?.payment_entry}`)}
                        value={data?.payment_entry}
                    />

                </TupleCard>

                <TupleCard isLoading={isLoading} title="Document Information">
                    <TupleCardLine title="Created On" value={dateFormatter(data?.creation)} />
                    <TupleCardLine title="Modified On" value={dateFormatter(data?.modified)} />
                    <TupleCardLine title="Owner" value={data?.owner} />
                    <TupleCardLine title="Modified By" value={data?.modified_by} />
                </TupleCard>
            </div>
        </>
    )
}

export const CHEQUE_STATUS = [
    { label: "Pending", value: "Pending" },
    { label: "Deposited", value: "Deposited" },
    { label: "Returned", value: "Returned" }
]

const CHEQU_STATUS_COLOUR_MAPPER: any = {
    Pending: "yellow",
    Deposited: "green",
    Canceled: "red",
    Returned: "orange"
}


export default ChequePaymentViewPage
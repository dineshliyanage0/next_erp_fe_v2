
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import TupleCard from "@/components/common/tuple-card/TupleCard.tsx";
import TupleCardLine, { EditableTupleCardLineTextProps } from "@/components/common/tuple-card/TupleCardLine.tsx";
import { useFormikX } from "@/components/hooks/useFormikX.tsx";
import { useSwrKey } from "@/components/hooks/useSwrKey";
import { htmlSanitizer } from "@/components/libs/libs";
import { SHIFT_PERIOD_TAGS } from "@/consts/tag.consts.ts";
import { dateFormatter } from "@/utils/utils.ts";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { keyInvalidator, useFrappeDeleteDoc, useFrappeGetDoc, useFrappeUpdateDoc } from "frappe-react-hooks";
import _ from "lodash";
import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";
import { Error as Er } from "frappe-js-sdk/lib/frappe_app/types"
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog"

const ViewShiftPeriodPage = () => {
    const { id } = useParams()

    const swrKey = useSwrKey(SHIFT_PERIOD_TAGS.VIEW, [id])
    const navigate = useNavigate()
    const { showConfirmationDialog } = useConfirmationDialog()

    const { data, isLoading }: any = useFrappeGetDoc('Shift Period', id, swrKey, { keepPreviousData: true })
    const { updateDoc, loading } = useFrappeUpdateDoc()
    const { deleteDoc } = useFrappeDeleteDoc()

    const formikX = useFormikX({
        initialValues: {},
        validationSchema: Yup.object({
            title: Yup.string().trim().required("Title is required"),
        }),
        onSubmit: (values) => {
            if (id) {
                toast.promise(updateDoc("Shift Period", id, values), {
                    loading: "Updating...",
                    error: (error: Error) => {
                        const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                        return htmlSanitizer(err_msg?.message || "An error occurred");
                    },
                    success() {
                        keyInvalidator([SHIFT_PERIOD_TAGS.LIST, swrKey as any, 'shift-period-list'])
                        return "Shift period updated successfully";
                    }
                });
            } else {
                toast.error("The document id cannot be found")
            }
        }
    })

    const onDeleteDoc = () => {
        toast.promise(deleteDoc("Shift Period", id), {
            loading: "Deleting...",
            error: (error: Er) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return htmlSanitizer(err_msg?.message || "An error occurred");
            },
            success() {
                keyInvalidator([swrKey as any, SHIFT_PERIOD_TAGS.LIST, 'shift-period-list'])
                navigate("/app/shift-period")
                return "Shift period has been deleted";
            }
        });
    }

    const formik = formikX.formik;

    useEffect(() => {
        if (!_.isEmpty(data)) {
            formik.setValues(data)
        }
    }, [JSON.stringify(data)])

    const editableConfigs = {
        title: {
            formikX,
            editable: true,
            name: "title",
            type: "input",
            onSave: formik.submitForm
        } as EditableTupleCardLineTextProps,
    }

    const pageActions: PageHeaderActions = [
        {
            text: "Delete",
            onClick: () => {
                showConfirmationDialog({
                    title: "Delete Shift Period",
                    description: "Are you sure, You want to delete the shift period?",
                    onConfirm: onDeleteDoc
                })
            },
            buttonVariant: "destructive",
        },
    ]

    return (
        <>
            <PageHeader
                enableBackButton
                formik={formik}
                title={formik.values?.name}
                isLoading={loading || isLoading}
                subtitle="Shift Period"
                actions={pageActions}
            />

            <div className="grid grid-cols-2 gap-3">
                <TupleCard title="Shift Period Information" isLoading={loading || isLoading}>

                    <TupleCardLine
                        title="Period"
                        value={formik.values.code}
                    />

                    <TupleCardLine
                        editableConfig={editableConfigs.title}
                        title="Title"
                        value={formik.values.title}
                    />

                </TupleCard>

                <TupleCard title="Document Information" isLoading={loading || isLoading}>
                    <TupleCardLine
                        title="Created On"
                        value={dateFormatter(formik.values?.creation)}
                    />

                    <TupleCardLine
                        title="Modified On"
                        value={dateFormatter(formik.values?.modified)}
                    />

                    <TupleCardLine
                        title="Owner"
                        value={formik.values?.owner}
                    />

                    <TupleCardLine
                        title="Modified By"
                        value={formik.values?.modified_by}
                    />
                </TupleCard>
            </div>
        </>
    )
}

export default ViewShiftPeriodPage;

